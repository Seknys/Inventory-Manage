const express = require('express');
const router = express.Router();
const pool = require('../database');

// GET low stock products
router.get('/low-stock', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *, 
             (min_stock_level - current_quantity) as units_needed
      FROM products 
      WHERE current_quantity <= min_stock_level 
      ORDER BY (current_quantity::float / min_stock_level::float) ASC
    `);
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
});

// GET inventory summary
router.get('/summary', async (req, res) => {
  try {
    const totalProducts = await pool.query('SELECT COUNT(*) as count FROM products');
    const lowStock = await pool.query('SELECT COUNT(*) as count FROM products WHERE current_quantity <= min_stock_level');
    const totalValue = await pool.query(`
      SELECT COALESCE(SUM(r.quantity * r.unit_cost), 0) as total_investment 
      FROM restocks r
    `);
    
    res.json({
      total_products: parseInt(totalProducts.rows[0].count),
      low_stock_products: parseInt(lowStock.rows[0].count),
      total_investment: parseFloat(totalValue.rows[0].total_investment)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch inventory summary' });
  }
});

module.exports = router;