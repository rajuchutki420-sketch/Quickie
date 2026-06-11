const inventory = require('./_data/inventory');

module.exports = (req, res) => {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
  return res.json(inventory);
};
