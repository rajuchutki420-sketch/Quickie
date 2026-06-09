const express   = require('express');
const inventory = require('../data/inventory');

const router = express.Router();

/**
 * GET /api/inventory
 * Returns the full static product list. No DB needed.
 */
router.get('/', (req, res) => {
  res.json(inventory);
});

module.exports = router;
