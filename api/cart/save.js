const { sendCheckoutEmail } = require('../_lib/mailer');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { email = '', items = [], total = 0 } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  console.log(`🛒 [cart] ${cleanEmail || 'anonymous'} · ${items.length} items · $${total}`);

  if (cleanEmail) await sendCheckoutEmail(cleanEmail, items, total);

  return res.json({ success: true });
};
