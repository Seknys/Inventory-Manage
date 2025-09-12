const express = require('express');
const cors = require('cors');
const pool = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Import routes
const productRoutes = require('./routes/products');
const restockRoutes = require('./routes/restocks');
const summaryRoutes = require('./routes/analytics/summary');
const barcodeSearchRoutes = require('./routes/barcodesearch');
const cagetoryRoutes = require('./routes/category');

// Use routes
app.use('/api/products', productRoutes);
app.use('/api/restocks', restockRoutes);
app.use('/api/analytics-summary', summaryRoutes);
app.use('/api/barcode-search', barcodeSearchRoutes);
app.use('/api/categories', cagetoryRoutes);

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working TESTING!' });
});

// Test database route
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products LIMIT 3');
    res.json({
      message: 'Database connected successfully!',
      products: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database connection failed' });
  }
});


// app.listen(PORT, () => {
//   console.log(`Server running on http://0.0.0.0:${PORT}`);
// });

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});