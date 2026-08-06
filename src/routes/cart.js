const express               = require('express');
const db                    = require('../lib/db');
const { sendCheckoutEmail } = require('../lib/mailer');

const router = express.Router();

const insertCart = db.prepare(`
  INSERT INTO cart_sessions (email, name, items, subtotal, delivery, tax, total)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const allCarts = db.prepare(`
  SELECT id, email, name, items, subtotal, delivery, tax, total, created_at
  FROM cart_sessions ORDER BY id DESC
`);

router.post('/save', async (req, res) => {
  const { email = '', name = '', items = [], subtotal = 0, delivery = 0, tax = 0, total = 0 } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const cleanEmail = email.toLowerCase().trim();

  try {
    insertCart.run(cleanEmail, name, JSON.stringify(items), subtotal, delivery, tax, total);
    const itemList = items.map((i) => `${i.qty}x ${i.name} ($${Number(i.price).toFixed(2)})`).join(', ');
    console.log(
      `🛒 [cart] ${name || 'anonymous'} <${cleanEmail || 'no email'}> ordered: ${itemList} ` +
      `— subtotal $${Number(subtotal).toFixed(2)}, tax $${Number(tax).toFixed(2)}, delivery $${Number(delivery).toFixed(2)}, total $${Number(total).toFixed(2)}`
    );
  } catch (err) {
    console.error('[cart POST sqlite]', err.message);
    return res.status(500).json({ error: 'Failed to save cart.' });
  }

  if (cleanEmail) sendCheckoutEmail(cleanEmail, items, total); // fire-and-forget
  return res.json({ success: true });
});

/* ── GET /api/cart (admin) ────────────────────────────────── */

router.get('/', (req, res) => {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const rows = allCarts.all().map((row) => ({ ...row, items: JSON.parse(row.items) }));
  return res.json(rows);
});

module.exports = router;
