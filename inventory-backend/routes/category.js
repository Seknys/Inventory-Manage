// routes/categories.js
const express = require('express');
const router = express.Router();
const pool = require('../database'); // your PostgreSQL pool connection

// GET all categories
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT id, name
      FROM categories
      ORDER BY name;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching categories:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
