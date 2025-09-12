// routes/report.js
const express = require('express');
const router = express.Router();
const pool = require('../../database'); // tu conexión PostgreSQL

// GET report (with optional dateMin and dateMax)
// Optional query param: excludeEmpty=true  -> exclude products without movements in the range
router.get('/', async (req, res) => {
  try {
    const dateMax = req.query.dateMax || new Date().toISOString();
    const dateMin = req.query.dateMin || '2025-01-01';
    const excludeEmpty = req.query.excludeEmpty === 'true';

    const query = `
      SELECT json_build_object(
        'dateMin', $1::text,
        'dateMax', $2::text,
        'restocks', COALESCE(json_agg(product_obj), '[]'::json)
      ) AS report
      FROM (
        SELECT json_build_object(
          'id', p.id,
          'name', p.name,
          'productRestocks', (
            SELECT json_agg(
              json_build_object(
                'restock_id', r.id,
                'quantity', COALESCE(r.quantity, sm.quantity),
                'unit_cost', r.unit_cost,
                'restock_date', r.restock_date,
                'movement_id', sm.id,
                'movement_type', sm.movement_type,
                'movement_quantity', sm.quantity,
                'reason', sm.reason,
                'movement_date', sm.movement_date
              ) ORDER BY sm.movement_date
            )
            FROM stock_movements sm
            LEFT JOIN restocks r ON sm.restock_id = r.id
            WHERE sm.product_id = p.id
              AND sm.movement_date BETWEEN $1::timestamp AND $2::timestamp
          )
        ) AS product_obj
        FROM products p
        WHERE p.is_active = true
        ${excludeEmpty ? `AND EXISTS (
            SELECT 1 FROM stock_movements sm2
            WHERE sm2.product_id = p.id
              AND sm2.movement_date BETWEEN $1::timestamp AND $2::timestamp
          )` : ''}
      ) sub;
    `;

    const { rows } = await pool.query(query, [dateMin, dateMax]);

    // Si no hay fila (ej. no products activos), devolver estructura vacía
    if (!rows || rows.length === 0 || !rows[0].report) {
      return res.json({
        dateMin,
        dateMax,
        restocks: []
      });
    }

    res.json(rows[0].report);
  } catch (err) {
    console.error('Error generating report:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
