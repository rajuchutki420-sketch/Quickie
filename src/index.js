require('dotenv').config();
const express  = require('express');
const cors     = require('cors');

const emailRoutes     = require('./routes/emails');
const inventoryRoutes = require('./routes/inventory');
const cartRoutes      = require('./routes/cart');
const dbRoutes        = require('./routes/db');

const app = express();

app.use(cors());
app.use(express.json());

/* ── Health check ── */
app.get('/', (req, res) => {
  res.json({ status: 'ok', app: 'Quickie API', version: '1.0.0' });
});

/* ── Routes ── */
app.use('/api/emails',    emailRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/cart',      cartRoutes);
app.use('/api/db',        dbRoutes);

/* ── 404 ── */
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
  console.log(` Quickie API running → http://localhost:${PORT}`)
);
