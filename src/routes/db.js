const express = require('express');
const db      = require('../lib/db');

const router = express.Router();

function requireAdmin(req, res, next) {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  next();
}

/* ── GET /api/db/tables — list table names ── */
router.get('/tables', requireAdmin, (req, res) => {
  const tables = db
    .prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`)
    .all()
    .map((r) => r.name);
  res.json(tables);
});

/* ── GET /api/db/tables/:name — raw rows + columns for one table ── */
router.get('/tables/:name', requireAdmin, (req, res) => {
  const { name } = req.params;
  const exists = db
    .prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?`)
    .get(name);
  if (!exists) return res.status(404).json({ error: 'No such table.' });

  const columns = db.pragma(`table_info(${name})`).map((c) => c.name);
  const rows = db.prepare(`SELECT * FROM "${name}"`).all();
  res.json({ columns, rows });
});

module.exports = router;
