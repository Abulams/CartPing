/**
 * CartPing — SQLite Database Layer
 * 
 * Tables:
 *   carts    — Abandoned cart queue with status tracking
 *   settings — Key-value store for merchant configuration
 */

const Database = require('better-sqlite3');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'cartping.db');

let db;

function getDB() {
  if (!db) {
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initDB() {
  const conn = getDB();

  conn.exec(`
    CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      token TEXT,
      orderId TEXT,
      customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      item TEXT,
      amount REAL DEFAULT 0,
      currency TEXT DEFAULT 'USD',
      checkoutUrl TEXT,
      rawPayload TEXT,
      status TEXT DEFAULT 'pending',
      statusNote TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      store TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT NOT NULL,
      platform TEXT NOT NULL,
      webhookUrl TEXT,
      source TEXT DEFAULT 'landing',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS opt_outs (
      phone TEXT PRIMARY KEY,
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_carts_status ON carts(status);
    CREATE INDEX IF NOT EXISTS idx_carts_phone ON carts(customerPhone);
    CREATE INDEX IF NOT EXISTS idx_carts_created ON carts(createdAt);
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(createdAt);
  `);

  // Seed default settings if not present
  const defaults = {
    storeName: 'My Store',
    delayMinutes: '30',
    defaultCountryCode: '+49',
    messageTemplate: `Hey {{name}}! 👋 Noticed your order for *{{item}} ({{currency}}{{amount}})* at *{{store}}* didn't go through.\n\nWe've held your item — tap here to finish in 10 seconds:\n{{link}}\n\nOr just reply here if you need help with payment or delivery!\n\n_Reply STOP to opt out • Automated via https://cartping.primeedge.app_`,
  };

  const insertDefault = conn.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(defaults)) {
    insertDefault.run(key, value);
  }
}

function addCart(data) {
  const conn = getDB();
  const stmt = conn.prepare(`
    INSERT INTO carts (platform, token, orderId, customerName, customerPhone, item, amount, currency, checkoutUrl, rawPayload)
    VALUES (@platform, @token, @orderId, @customerName, @customerPhone, @item, @amount, @currency, @checkoutUrl, @rawPayload)
  `);
  const result = stmt.run(data);
  return { id: result.lastInsertRowid, ...data };
}

function getCart(id) {
  const conn = getDB();
  return conn.prepare('SELECT * FROM carts WHERE id = ?').get(id);
}

function findActiveCartByOrderOrPhone(orderId, phone) {
  const conn = getDB();
  if (orderId) {
    const byOrder = conn.prepare(`
      SELECT * FROM carts WHERE orderId = ? AND status IN ('pending', 'sent') ORDER BY id DESC LIMIT 1
    `).get(String(orderId));
    if (byOrder) return byOrder;
  }
  if (phone) {
    return conn.prepare(`
      SELECT * FROM carts WHERE customerPhone = ? AND status IN ('pending', 'sent') ORDER BY id DESC LIMIT 1
    `).get(phone);
  }
  return null;
}

function updateCartStatus(id, status, note = '') {
  const conn = getDB();
  conn.prepare(`
    UPDATE carts SET status = ?, statusNote = ?, updatedAt = datetime('now') WHERE id = ?
  `).run(status, note, id);
}

function getAllCarts(limit = 100) {
  const conn = getDB();
  return conn.prepare('SELECT * FROM carts ORDER BY createdAt DESC LIMIT ?').all(limit);
}

function addLead(data) {
  const conn = getDB();
  const stmt = conn.prepare(`
    INSERT INTO leads (store, whatsapp, email, platform, webhookUrl, source)
    VALUES (@store, @whatsapp, @email, @platform, @webhookUrl, @source)
  `);
  const result = stmt.run(data);
  return { id: result.lastInsertRowid, ...data };
}

function getAllLeads(limit = 100) {
  const conn = getDB();
  return conn.prepare('SELECT * FROM leads ORDER BY createdAt DESC LIMIT ?').all(limit);
}

function addOptOut(phone) {
  const conn = getDB();
  conn.prepare('INSERT OR IGNORE INTO opt_outs (phone) VALUES (?)').run(phone);
}

function isOptedOut(phone) {
  const conn = getDB();
  return !!conn.prepare('SELECT 1 FROM opt_outs WHERE phone = ?').get(phone);
}

function getSettings() {
  const conn = getDB();
  const rows = conn.prepare('SELECT key, value FROM settings').all();
  const settings = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  // Parse numeric values
  if (settings.delayMinutes) settings.delayMinutes = parseInt(settings.delayMinutes, 10);
  return settings;
}

function updateSettings(updates) {
  const conn = getDB();
  const stmt = conn.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  const transaction = conn.transaction((entries) => {
    for (const [key, value] of entries) {
      if (value !== undefined && value !== null) {
        stmt.run(key, String(value));
      }
    }
  });
  transaction(Object.entries(updates));
}

function getStats() {
  const conn = getDB();

  const total = conn.prepare('SELECT COUNT(*) as count FROM carts').get().count;
  const pending = conn.prepare("SELECT COUNT(*) as count FROM carts WHERE status = 'pending'").get().count;
  const sent = conn.prepare("SELECT COUNT(*) as count FROM carts WHERE status = 'sent'").get().count;
  const recovered = conn.prepare("SELECT COUNT(*) as count FROM carts WHERE status = 'recovered'").get().count;
  const failed = conn.prepare("SELECT COUNT(*) as count FROM carts WHERE status = 'failed'").get().count;

  const totalAmountRow = conn.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM carts").get();
  const recoveredAmountRow = conn.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM carts WHERE status = 'recovered'").get();
  const sentAmountRow = conn.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM carts WHERE status = 'sent'").get();

  return {
    total,
    pending,
    sent,
    recovered,
    failed,
    totalAmount: totalAmountRow.total,
    recoveredAmount: recoveredAmountRow.total,
    sentAmount: sentAmountRow.total,
    recoveryRate: sent > 0 ? Math.round((recovered / sent) * 100) : 0,
  };
}

module.exports = {
  initDB,
  addCart,
  getCart,
  findActiveCartByOrderOrPhone,
  updateCartStatus,
  getAllCarts,
  addLead,
  getAllLeads,
  addOptOut,
  isOptedOut,
  getSettings,
  updateSettings,
  getStats,
};
