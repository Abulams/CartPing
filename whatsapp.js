/**
 * CartPing — WhatsApp Multi-Device Socket via Baileys 6.7.22
 *
 * Key protocol rules:
 *   - Status 515 (restartRequired): Pairing just succeeded! Keep saved creds & reconnect immediately.
 *   - Status 401 (loggedOut): Device unlinked from phone. Wipe session & generate fresh QR.
 *   - Status 408 (timedOut): QR expired or network timeout. Backoff & reconnect.
 */

const baileys = require('@whiskeysockets/baileys');

const makeWASocket = baileys.default || baileys.makeWASocket || baileys;
const useMultiFileAuthState = baileys.useMultiFileAuthState;
const DisconnectReason = baileys.DisconnectReason;
const makeCacheableSignalKeyStore = baileys.makeCacheableSignalKeyStore;
const fetchLatestBaileysVersion = baileys.fetchLatestBaileysVersion;
const Browsers = baileys.Browsers;

const pino = require('pino');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const AUTH_DIR = path.join(DATA_DIR, 'wa-session');
const logger = pino({ level: 'silent' });

const connectionState = {
  connected: false,
  qr: null,
  phone: null,
  sock: null,
  isConnecting: false,
  lastError: null,
};

let cachedLatestVersion = null;
let reconnectTimer = null;
let retryCount = 0;
let optOutHandler = null;

function setOptOutHandler(fn) {
  optOutHandler = fn;
}

function getConnectionState() {
  return {
    connected: connectionState.connected,
    qr: connectionState.qr,
    phone: connectionState.phone,
    lastError: connectionState.lastError,
  };
}

async function getWAVersion() {
  try {
    const { version, isLatest } = await fetchLatestBaileysVersion();
    if (isLatest && Array.isArray(version)) {
      cachedLatestVersion = version;
      return { version, isLatest };
    }
  } catch (_) {}

  if (cachedLatestVersion) {
    return { version: cachedLatestVersion, isLatest: true };
  }
  // Safe recent fallback if offline
  return { version: [2, 3000, 1056491763], isLatest: false };
}

async function startWhatsApp() {
  if (connectionState.isConnecting) return;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  connectionState.isConnecting = true;
  connectionState.lastError = null;

  try {
    if (!fs.existsSync(AUTH_DIR)) {
      fs.mkdirSync(AUTH_DIR, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version, isLatest } = await getWAVersion();
    console.log(`  🔧 Baileys WA v${version.join('.')} (latest: ${isLatest})`);

    const socketFactory = typeof makeWASocket === 'function' ? makeWASocket : makeWASocket.default;

    const sock = socketFactory({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      logger,
      browser: Browsers.macOS('Chrome'),
      generateHighQualityLinkPreview: false,
      syncFullHistory: false,
      markOnlineOnConnect: false,
      connectTimeoutMs: 60_000,
      keepAliveIntervalMs: 25_000,
      getMessage: async () => ({ conversation: '' }),
    });

    connectionState.sock = sock;
    connectionState.isConnecting = false;

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        connectionState.qr = qr;
        connectionState.connected = false;
        retryCount = 0;
        console.log('  📲 New QR ready — open Dashboard to scan');
      }

      if (connection === 'open') {
        connectionState.connected = true;
        connectionState.qr = null;
        connectionState.lastError = null;
        retryCount = 0;

        const me = sock.user;
        connectionState.phone = me?.id ? me.id.split(':')[0].split('@')[0] : null;
        console.log(`  ✅ WhatsApp connected as +${connectionState.phone}`);
      }

      if (connection === 'close') {
        connectionState.connected = false;
        connectionState.qr = null;

        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const DR = DisconnectReason;

        if (statusCode === DR.restartRequired) {
          // CRITICAL: 515 means pairing succeeded and WhatsApp requires a reconnect WITH saved creds!
          console.log('  🔄 Pairing complete (515 restartRequired) — reconnecting with saved session...');
          reconnectTimer = setTimeout(() => startWhatsApp(), 1000);
        } else if (statusCode === DR.loggedOut) {
          console.log('  ❌ Logged out (401) — clearing session for fresh link');
          connectionState.lastError = 'Device logged out. Please link again.';
          _wipeSession();
          reconnectTimer = setTimeout(() => startWhatsApp(), 2000);
        } else if (statusCode === DR.badSession) {
          console.log('  ❌ Bad session (500) — clearing & restarting');
          connectionState.lastError = 'Session corrupted. Generating fresh QR.';
          _wipeSession();
          reconnectTimer = setTimeout(() => startWhatsApp(), 2000);
        } else {
          // Exponential backoff (4s -> 8s -> 15s -> 30s max) to avoid spamming WhatsApp servers
          retryCount++;
          const delay = Math.min(30_000, 4000 * Math.pow(1.5, Math.min(retryCount - 1, 5)));
          connectionState.lastError = `Disconnected (${statusCode || 'network'}). Reconnecting...`;
          console.log(`  ⚠️  Disconnected (${statusCode}) — reconnecting in ${Math.round(delay / 1000)}s`);
          reconnectTimer = setTimeout(() => startWhatsApp(), delay);
        }
      }
    });

    // Listen for incoming STOP / opt-out replies
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify' || !Array.isArray(messages)) return;
      for (const msg of messages) {
        try {
          if (!msg.message || msg.key?.fromMe) continue;
          const jid = msg.key?.remoteJidAlt || msg.key?.remoteJid || '';
          if (!jid.endsWith('@s.whatsapp.net')) continue;

          const rawText =
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text ||
            '';
          const normalized = rawText.trim().toUpperCase();
          if (!['STOP', 'UNSUBSCRIBE', 'OPT OUT', 'OPTOUT'].includes(normalized)) continue;

          const digits = jid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
          if (!digits) continue;

          const phone = `+${digits}`;
          if (typeof optOutHandler === 'function') {
            optOutHandler(phone);
          }
          console.log(`  🛑 Opt-out received from ${phone}`);
          await sock.sendMessage(jid, {
            text: "You've been opted out and won't receive further automated checkout reminders.",
          });
        } catch (_) {}
      }
    });
  } catch (err) {
    connectionState.isConnecting = false;
    connectionState.lastError = err.message;
    console.error('  ❌ WhatsApp init error:', err.message);
    reconnectTimer = setTimeout(() => startWhatsApp(), 5000);
  }
}

function _wipeSession() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  try {
    if (connectionState.sock) connectionState.sock.end(undefined);
  } catch (_) {}
  connectionState.connected = false;
  connectionState.qr = null;
  connectionState.phone = null;
  connectionState.sock = null;
  connectionState.isConnecting = false;
  if (fs.existsSync(AUTH_DIR)) {
    fs.rmSync(AUTH_DIR, { recursive: true, force: true });
  }
}

/**
 * Request an 8-digit pairing code.
 * Resets any half-registered session first so pairing starts cleanly.
 */
async function requestPairingCode(phone) {
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.length < 7) {
    throw new Error('Enter full number with country code e.g. +2348012345678');
  }
  if (connectionState.connected) {
    throw new Error('Already connected — no pairing needed');
  }

  // Ensure we have an active, unregistered socket ready for pairing
  if (!connectionState.sock || !connectionState.qr) {
    _wipeSession();
    await startWhatsApp();
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 500));
      if (connectionState.sock && connectionState.qr) break;
    }
  }

  if (!connectionState.sock) {
    throw new Error('WhatsApp socket failed to start');
  }

  const code = await connectionState.sock.requestPairingCode(digits);
  return code?.match(/.{1,4}/g)?.join('-') || code;
}

/**
 * Wipe session and restart — generates a fresh QR code.
 */
async function resetSession() {
  _wipeSession();
  await startWhatsApp();
}

/**
 * Send a text message via the linked WhatsApp number.
 * Resolves the recipient's LID/JID via onWhatsApp() to avoid 400 bad-request
 * errors on LID-migrated WhatsApp accounts (including self-chat).
 */
async function sendRecoveryMessage(phone, text) {
  if (!connectionState.connected || !connectionState.sock) {
    throw new Error('WhatsApp not connected');
  }
  const sock = connectionState.sock;
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) throw new Error(`Invalid phone number: ${phone}`);

  let targetJid = `${digits}@s.whatsapp.net`;
  let fallbackJid = null;

  try {
    const [lookup] = await sock.onWhatsApp(digits);
    if (lookup && lookup.exists === false) {
      throw new Error(`Number ${phone} is not on WhatsApp`);
    }
    if (lookup?.lid) {
      targetJid = lookup.lid;
      fallbackJid = lookup.jid || `${digits}@s.whatsapp.net`;
    } else if (lookup?.jid) {
      targetJid = lookup.jid;
    }
  } catch (lookupErr) {
    if (lookupErr.message?.includes('not on WhatsApp')) throw lookupErr;
    // If onWhatsApp lookup fails transiently, fall back to standard JID
  }

  try {
    await sock.sendMessage(targetJid, { text });
  } catch (sendErr) {
    if (fallbackJid && fallbackJid !== targetJid) {
      await sock.sendMessage(fallbackJid, { text });
    } else {
      throw sendErr;
    }
  }
}

module.exports = {
  startWhatsApp,
  getConnectionState,
  sendRecoveryMessage,
  requestPairingCode,
  resetSession,
  setOptOutHandler,
};
