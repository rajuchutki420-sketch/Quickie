const Database = require('better-sqlite3');
const path     = require('path');
const fs       = require('fs');

const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'quickie.db'));

// Keep reads fast and writes safe
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS emails (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT    NOT NULL UNIQUE,
    points      INTEGER NOT NULL DEFAULT 50,
    signed_up_at TEXT   NOT NULL DEFAULT (datetime('now')),
    name        TEXT
  );

  CREATE TABLE IF NOT EXISTS cart_sessions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT,
    name        TEXT,
    items       TEXT    NOT NULL,
    subtotal    REAL    NOT NULL DEFAULT 0,
    delivery    REAL    NOT NULL DEFAULT 0,
    tax         REAL    NOT NULL DEFAULT 0,
    total       REAL    NOT NULL DEFAULT 0,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

const emailColumns = db.pragma('table_info(emails)').map((c) => c.name);
if (!emailColumns.includes('name')) {
  db.exec('ALTER TABLE emails ADD COLUMN name TEXT');
}

module.exports = db;
