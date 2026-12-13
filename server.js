/**
 * CartPing MVP — Automated WhatsApp Cart Recovery Engine
 * 
 * Architecture:
 *   Express server → Webhook Ingestor → SQLite Queue → Smart Delay → Baileys WhatsApp Socket → Message Dispatch
 * 
 * Endpoints:
 *   GET  /                        → Landing page
 *   GET  /dashboard               → Merchant dashboard (QR link, cart feed, stats)
 *   POST /webhook/:platform/:token → Ingest abandoned cart events from Shopify/Paystack/Stripe/WooCommerce
 *   GET  /api/qr                  → Current QR code as data URL (for dashboard polling)
 *   GET  /api/status              → WhatsApp connection status
 *   GET  /api/carts               → List of all carts with status
 *   POST /api/test-ping           → Send a test recovery message to your own number
 *   POST /api/settings            → Update store settings (name, delay, message template)
 *   GET  /api/stats               → Recovery stats
 */

const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');
const QRCode = require('qrcode');
const pino = require('pino');
const { startWhatsApp, getConnectionState, sendRecoveryMessage, requestPairingCode, resetSession, setOptOutHandler } = require('./whatsapp');
const { initDB, addCart, getCart, findActiveCartByOrderOrPhone, updateCartStatus, getAllCarts, addLead, getAllLeads, addOptOut, isOptedOut, getSettings, updateSettings, getStats } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const DASHBOARD_PASS = process.env.DASHBOARD_PASS || '';
const logger = pino({ level: 'info' });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Optional Basic Auth guard for /dashboard and /api/* when DASHBOARD_PASS env var is set
function requireDashboardAuth(req, res, next) {
  if (!DASHBOARD_PASS) return next();
  const header = req.headers.authorization || '';
  if (header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const pass = decoded.split(':').slice(1).join(':');
    if (pass === DASHBOARD_PASS) return next();
  }
  res.setHeader('WWW-Authenticate', 'Basic realm="CartPing Dashboard"');
  return res.status(401).send('Authentication required');
}

// ─── Public Lead Capture (CORS-enabled for Vercel landing page) ───
function setLeadCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

app.options('/api/leads', (req, res) => {
  setLeadCors(res);
  res.sendStatus(204);
});

app.post('/api/leads', async (req, res) => {
  setLeadCors(res);
  const { store, whatsapp, email, platform, source } = req.body || {};
  if (!store || !whatsapp || !email || !platform) {
    return res.status(400).json({ error: 'store, whatsapp, email, and platform are required' });
  }

  const prefix = platform === 'woocommerce' ? 'woo' : platform;
  const token = Math.random().toString(36).substring(2, 10);
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const webhookUrl = `${proto}://${req.get('host')}/webhook/${prefix}/live_${token}`;

  const lead = addLead({
    store: String(store).trim(),
    whatsapp: normalizePhone(String(whatsapp).trim()),
    email: String(email).trim(),
    platform: String(platform).trim(),
    webhookUrl,
    source: source ? String(source) : 'landing',
  });

  logger.info({ leadId: lead.id, store: lead.store, platform: lead.platform }, 'New lead captured');

  // Notify merchant WhatsApp (if connected) without blocking the HTTP response
  const state = getConnectionState();
  const alertTarget = process.env.ALERT_PHONE || state.phone;
  if (state.connected && alertTarget) {
    const alertMsg = `🔔 *New CartPing Sign-up!*\n\n*Store:* ${lead.store}\n*Platform:* ${lead.platform}\n*WhatsApp:* ${lead.whatsapp}\n*Email:* ${lead.email}`;
    sendRecoveryMessage(alertTarget, alertMsg).catch((err) => {
      logger.warn({ err }, 'Failed to send lead WhatsApp alert');
    });
  }

  res.status(201).json({ saved: true, id: lead.id, webhookUrl });
});

app.use('/api', requireDashboardAuth);
app.get('/dashboard.html', requireDashboardAuth);
app.use(express.static(path.join(__dirname, 'public')));

// ─── Initialize Database ───
initDB();

// ─── Healthcheck (for Railway) ───
app.get('/health', (req, res) => {
  const state = getConnectionState();
  res.status(200).json({ ok: true, whatsapp: state.connected ? 'connected' : 'awaiting_link' });
});

// ─── Serve Landing Page ───
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ─── Serve Dashboard ───
app.get('/dashboard', requireDashboardAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// ─── Webhook Ingestor ───
// Accepts POST from Shopify, Paystack, Stripe, WooCommerce
app.post('/webhook/:platform/:token', (req, res) => {
  const { platform, token } = req.params;
  const body = req.body;

  logger.info({ platform, token }, 'Webhook received');

  let parsed;
  try {
    parsed = parseWebhookPayload(platform, body);
  } catch (err) {
    logger.error({ err, platform }, 'Failed to parse webhook payload');
    return res.status(400).json({ error: 'Invalid payload', details: err.message });
  }

  // Handle paid-order events: cancel pending nudge or attribute recovery
  if (isPaidEvent(platform, body, req.headers)) {
    const normalizedPhone = parsed.phone ? normalizePhone(parsed.phone) : '';
    const existing = findActiveCartByOrderOrPhone(parsed.orderId, normalizedPhone);
    if (existing) {
      const timer = pendingTimers.get(existing.id);
      if (timer) {
        clearTimeout(timer);
        pendingTimers.delete(existing.id);
      }
      if (existing.status === 'sent') {
        updateCartStatus(existing.id, 'recovered', 'Paid after WhatsApp nudge');
        logger.info({ cartId: existing.id }, 'Cart marked recovered via paid webhook');
        return res.status(200).json({ received: true, action: 'recovered', cartId: existing.id });
      } else {
        updateCartStatus(existing.id, 'cancelled_paid', 'Paid before nudge fired');
        logger.info({ cartId: existing.id }, 'Pending nudge cancelled (customer already paid)');
        return res.status(200).json({ received: true, action: 'cancelled_paid', cartId: existing.id });
      }
    }
    return res.status(200).json({ received: true, action: 'ignored_paid_no_active_cart' });
  }

  if (!parsed.phone || !parsed.customerName) {
    return res.status(400).json({ error: 'Missing customer phone or name' });
  }

  const settings = getSettings();
  const normalizedPhone = normalizePhone(parsed.phone, settings.defaultCountryCode);

  // Store in queue
  const cart = addCart({
    platform,
    token,
    orderId: parsed.orderId || `ORD-${Date.now()}`,
    customerName: parsed.customerName,
    customerPhone: normalizedPhone,
    item: parsed.item || 'Unknown Item',
    amount: parsed.amount || 0,
    currency: parsed.currency || 'USD',
    checkoutUrl: parsed.checkoutUrl || '',
    rawPayload: JSON.stringify(body),
  });

  if (isOptedOut(normalizedPhone)) {
    updateCartStatus(cart.id, 'opted_out', 'Buyer previously opted out (STOP)');
    logger.info({ cartId: cart.id, phone: normalizedPhone }, 'Skipped recovery (buyer opted out)');
    return res.status(200).json({ received: true, cartId: cart.id, action: 'skipped_opted_out' });
  }

  logger.info({ cartId: cart.id, orderId: cart.orderId }, 'Cart queued for recovery');

  // Schedule smart delay
  const delayMinutes = scheduleRecovery(cart);

  res.status(200).json({ received: true, cartId: cart.id, scheduledIn: `${delayMinutes} minutes` });
});

// ─── API: QR Code ───
app.get('/api/qr', async (req, res) => {
  const state = getConnectionState();
  if (state.qr) {
    try {
      const dataUrl = await QRCode.toDataURL(state.qr, { width: 300, margin: 2 });
      return res.json({ status: 'qr_ready', qr: dataUrl });
    } catch (err) {
      return res.json({ status: 'error', message: 'Failed to generate QR' });
    }
  } else if (state.connected) {
    return res.json({ status: 'connected', phone: state.phone || 'linked' });
  } else {
    return res.json({ status: 'connecting', message: 'Initializing WhatsApp socket...' });
  }
});

// ─── API: Connection Status ───
app.get('/api/status', (req, res) => {
  const state = getConnectionState();
  res.json({
    connected: state.connected,
    phone: state.phone || null,
    status: state.connected ? 'connected' : state.qr ? 'awaiting_scan' : 'connecting',
  });
});

// ─── API: Request Phone Pairing Code ───
app.post('/api/pair-code', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number with country code is required' });
  try {
    const code = await requestPairingCode(phone);
    res.json({ code });
  } catch (err) {
    logger.error({ err }, 'Pairing code request failed');
    res.status(400).json({ error: err.message });
  }
});

// ─── API: Reset WhatsApp Session ───
app.post('/api/reset-session', async (req, res) => {
  try {
    await resetSession();
    res.json({ reset: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── API: Cart List ───
app.get('/api/carts', (req, res) => {
  const carts = getAllCarts();
  res.json(carts);
});

// ─── API: Leads List ───
app.get('/api/leads', (req, res) => {
  res.json(getAllLeads());
});

// ─── API: Mark Cart Recovered ───
app.post('/api/carts/:id/recover', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const cart = getCart(id);
  if (!cart) return res.status(404).json({ error: 'Cart not found' });

  const timer = pendingTimers.get(id);
  if (timer) {
    clearTimeout(timer);
    pendingTimers.delete(id);
  }

  updateCartStatus(id, 'recovered', 'Marked recovered manually');
  res.json({ updated: true, id, status: 'recovered' });
});

// ─── API: Stats ───
app.get('/api/stats', (req, res) => {
  const stats = getStats();
  res.json(stats);
});

// ─── API: Settings ───
app.get('/api/settings', (req, res) => {
  res.json(getSettings());
});

app.post('/api/settings', (req, res) => {
  const { storeName, delayMinutes, defaultCountryCode, messageTemplate } = req.body;
  updateSettings({ storeName, delayMinutes, defaultCountryCode, messageTemplate });
  res.json({ updated: true, settings: getSettings() });
});

// ─── API: Test Ping ───
app.post('/api/test-ping', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number required' });

  const state = getConnectionState();
  if (!state.connected) {
    return res.status(503).json({ error: 'WhatsApp not connected. Scan the QR code first.' });
  }

  const settings = getSettings();
  const testMessage = `Hey! 👋 This is a test from *${settings.storeName || 'CartPing'}*.\n\nIf you're seeing this, your WhatsApp recovery automation is working perfectly! ✅\n\n_Automated via https://cartping.primeedge.app_`;

  try {
    await sendRecoveryMessage(normalizePhone(phone, settings.defaultCountryCode), testMessage);
    res.json({ sent: true, to: phone });
  } catch (err) {
    logger.error({ err }, 'Test ping failed');
    res.status(500).json({ error: 'Failed to send message', details: err.message });
  }
});

// ─── Webhook Payload Parsers ───
function parseWebhookPayload(platform, body) {
  switch (platform) {
    case 'shopify':
      return parseShopify(body);
    case 'paystack':
      return parsePaystack(body);
    case 'stripe':
      return parseStripe(body);
    case 'woo':
    case 'woocommerce':
      return parseWooCommerce(body);
    default:
      // Generic fallback: accept flat JSON with known fields
      return {
        orderId: body.order_id || body.orderId || body.id,
        customerName: body.customer_name || body.customerName || body.customer?.name || body.name,
        phone: body.phone || body.customer_phone || body.customer?.phone || body.billing?.phone,
        item: body.item || body.product || body.line_items?.[0]?.title || body.items?.[0]?.name,
        amount: body.amount || body.total || body.total_price,
        currency: body.currency || 'USD',
        checkoutUrl: body.checkout_url || body.checkoutUrl || body.abandoned_checkout_url || '',
      };
  }
}

function parseShopify(body) {
  // Shopify sends "checkouts/create" or "checkouts/update" webhook
  const lineItem = body.line_items?.[0];
  return {
    orderId: body.id?.toString() || body.cart_token,
    customerName: body.customer?.first_name || body.billing_address?.first_name || body.shipping_address?.first_name || 'Customer',
    phone: body.phone || body.customer?.phone || body.billing_address?.phone || body.shipping_address?.phone,
    item: lineItem ? `${lineItem.title}${lineItem.variant_title ? ` (${lineItem.variant_title})` : ''}` : 'Your items',
    amount: parseFloat(body.total_price || body.subtotal_price || 0),
    currency: body.currency || 'USD',
    checkoutUrl: body.abandoned_checkout_url || '',
  };
}

function parsePaystack(body) {
  // Paystack fires "charge.failed" or "transfer.failed" events
  const data = body.data || body;
  const customer = data.customer || {};
  const meta = data.metadata || {};
  return {
    orderId: data.reference || data.id?.toString(),
    customerName: customer.first_name || meta.customer_name || meta.name || customer.email?.split('@')[0] || 'Customer',
    phone: customer.phone || meta.phone || meta.customer_phone,
    item: meta.item || meta.product || meta.cart_description || 'Your order',
    amount: (data.amount || 0) / 100, // Paystack amounts are in kobo/cents
    currency: data.currency || 'NGN',
    checkoutUrl: meta.checkout_url || meta.payment_link || '',
  };
}

function parseStripe(body) {
  // Stripe fires "checkout.session.expired" or "charge.failed"
  const obj = body.data?.object || body;
  const meta = obj.metadata || {};
  return {
    orderId: obj.id || obj.payment_intent,
    customerName: obj.customer_details?.name || meta.customer_name || 'Customer',
    phone: obj.customer_details?.phone || meta.phone,
    item: meta.item || meta.product || obj.line_items?.data?.[0]?.description || 'Your order',
    amount: (obj.amount_total || obj.amount || 0) / 100,
    currency: (obj.currency || 'usd').toUpperCase(),
    checkoutUrl: obj.url || meta.checkout_url || '',
  };
}

function parseWooCommerce(body) {
  // WooCommerce sends order webhook
  const billing = body.billing || {};
  const lineItem = body.line_items?.[0];
  return {
    orderId: body.id?.toString() || body.order_key,
    customerName: billing.first_name || body.customer_note_first_name || 'Customer',
    phone: billing.phone,
    item: lineItem ? lineItem.name : 'Your order',
    amount: parseFloat(body.total || 0),
    currency: body.currency || 'USD',
    checkoutUrl: body.checkout_url || body._links?.checkout?.[0]?.href || '',
  };
}

// ─── Currency & Phone Normalization ───
const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  NGN: '₦',
  INR: '₹',
  SGD: 'S$',
  AUD: 'A$',
  CAD: 'C$',
  AED: 'AED ',
  SAR: 'SAR ',
  MYR: 'RM ',
  IDR: 'Rp ',
  CHF: 'CHF ',
  JPY: '¥',
};

function formatCurrencySymbol(currency) {
  const code = (currency || 'USD').toString().trim().toUpperCase();
  return CURRENCY_SYMBOLS[code] || `${code} `;
}

function normalizePhone(phone, defaultCountryCode = '+49') {
  if (!phone) return '';
  let cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.slice(2);
  }
  if (!cleaned.startsWith('+')) {
    const cc = (defaultCountryCode || '+49').startsWith('+')
      ? defaultCountryCode
      : '+' + defaultCountryCode;
    const ccDigits = cc.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = cc + cleaned.slice(1);
    } else if (cleaned.startsWith(ccDigits) && cleaned.length >= ccDigits.length + 7) {
      cleaned = '+' + cleaned;
    } else {
      cleaned = cc + cleaned;
    }
  }
  return cleaned;
}

function isPaidEvent(platform, body, headers) {
  const event = (body.event || body.type || headers['x-shopify-topic'] || '').toLowerCase();
  if (['charge.success', 'checkout.session.completed', 'payment_intent.succeeded', 'orders/paid', 'order.paid'].includes(event)) {
    return true;
  }
  if (platform === 'woo' || platform === 'woocommerce') {
    return ['processing', 'completed'].includes((body.status || '').toLowerCase());
  }
  if (body.financial_status === 'paid') return true;
  return false;
}

// ─── Smart Delay & Recovery Dispatch ───
const pendingTimers = new Map();

function scheduleRecovery(cart) {
  const settings = getSettings();
  const delayMinutes = settings.delayMinutes || 30;
  const delayMs = delayMinutes * 60 * 1000;

  const timerId = setTimeout(async () => {
    pendingTimers.delete(cart.id);
    await attemptRecovery(cart);
  }, delayMs);

  pendingTimers.set(cart.id, timerId);
  logger.info({ cartId: cart.id, delayMinutes }, 'Recovery scheduled');
  return delayMinutes;
}

async function attemptRecovery(cart) {
  // Re-fetch cart to check if it was already recovered or cancelled
  const current = getCart(cart.id);
  if (!current || current.status !== 'pending') {
    logger.info({ cartId: cart.id, status: current?.status }, 'Cart no longer pending, skipping');
    return;
  }

  if (isOptedOut(current.customerPhone)) {
    updateCartStatus(cart.id, 'opted_out', 'Buyer opted out (STOP)');
    logger.info({ cartId: cart.id, phone: current.customerPhone }, 'Skipped recovery (buyer opted out)');
    return;
  }

  const state = getConnectionState();
  if (!state.connected) {
    logger.warn({ cartId: cart.id }, 'WhatsApp not connected, marking as failed');
    updateCartStatus(cart.id, 'failed', 'WhatsApp not connected');
    return;
  }

  const settings = getSettings();
  const message = buildRecoveryMessage(current, settings);

  try {
    await sendRecoveryMessage(current.customerPhone, message);
    updateCartStatus(cart.id, 'sent', 'Message delivered');
    logger.info({ cartId: cart.id, phone: current.customerPhone }, 'Recovery message sent');
  } catch (err) {
    logger.error({ err, cartId: cart.id }, 'Failed to send recovery message');
    updateCartStatus(cart.id, 'failed', err.message);
  }
}

function buildRecoveryMessage(cart, settings) {
  const storeName = settings.storeName || 'Our Store';
  const template = settings.messageTemplate || 
    `Hey {{name}}! 👋 Noticed your order for the *{{item}} ({{currency}} {{amount}})* at *{{store}}* didn't go through.\n\nWe've held your item — tap here to finish in 10 seconds:\n{{link}}\n\nOr just reply here if you need help with payment or delivery!\n\n_Reply STOP to opt out • Automated via https://cartping.primeedge.app_`;

  const checkoutLink = cart.checkoutUrl || `https://${storeName.toLowerCase().replace(/[^a-z0-9]/g, '')}.myshopify.com/checkouts/recover`;

  return template
    .replace(/\{\{name\}\}/g, cart.customerName)
    .replace(/\{\{item\}\}/g, cart.item)
    .replace(/\{\{amount\}\}/g, Number(cart.amount).toLocaleString())
    .replace(/\{\{currency\}\}/g, formatCurrencySymbol(cart.currency))
    .replace(/\{\{store\}\}/g, storeName)
    .replace(/\{\{link\}\}/g, checkoutLink);
}

// ─── Re-schedule any pending carts on restart ───
function resumePendingCarts() {
  const carts = getAllCarts().filter(c => c.status === 'pending');
  for (const cart of carts) {
    const createdUtc = cart.createdAt.includes('Z') ? cart.createdAt : cart.createdAt.replace(' ', 'T') + 'Z';
    const ageMs = Date.now() - new Date(createdUtc).getTime();
    const settings = getSettings();
    const delayMs = (settings.delayMinutes || 30) * 60 * 1000;
    const remaining = delayMs - ageMs;

    if (remaining <= 0) {
      // Overdue, attempt immediately
      attemptRecovery(cart);
    } else {
      const timerId = setTimeout(() => {
        pendingTimers.delete(cart.id);
        attemptRecovery(cart);
      }, remaining);
      pendingTimers.set(cart.id, timerId);
    }
  }
  if (carts.length > 0) {
    logger.info({ count: carts.length }, 'Resumed pending cart recovery timers');
  }
}

// ─── Boot ───
app.listen(PORT, async () => {
  logger.info({ port: PORT }, 'CartPing server started');
  console.log(`\n  🟢 CartPing running at http://localhost:${PORT}`);
  console.log(`  📱 Dashboard:  http://localhost:${PORT}/dashboard`);
  console.log(`  🌐 Landing:    http://localhost:${PORT}\n`);

  // Register STOP opt-out listener
  setOptOutHandler((phone) => {
    addOptOut(phone);
    logger.info({ phone }, 'Recorded buyer opt-out');
  });

  // Start WhatsApp connection
  await startWhatsApp();

  // Resume any pending carts from DB
  resumePendingCarts();
});
