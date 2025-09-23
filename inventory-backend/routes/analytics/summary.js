// routes/report.js
const express = require('express');
const router = express.Router();
const pool = require('../../database'); // tu conexión PostgreSQL

// GET report (with optional dateMin and dateMax)
// Optional query param: excludeEmpty=true  -> exclude products without movements in the range
router.post('/', async (req, res) => {
  const { dateMin, dateMax, excludeEmpty } = req.body;
  try {

    const start = dateMin || '2025-01-01';
    const end = dateMax || new Date().toISOString();

    //const exclude = excludeEmpty ?? false;
    // SQL adding the null date (initial stock movements without restock id)  
    //     const query = `
    //   SELECT json_build_object(
    //     'dateMin', $1::text,
    //     'dateMax', $2::text,
    //     'restocks', COALESCE(json_agg(product_obj), '[]'::json)
    //   ) AS report
    //   FROM (
    //     SELECT json_build_object(
    //       'id', p.id,
    //       'name', p.name,
    //       'is_iva', p.is_iva,
    //       'productRestocks', (
    //         SELECT json_agg(
    //           json_build_object(
    //             'movement_id', sm.id,
    //             'movement_type', sm.movement_type,
    //             'movement_quantity', sm.quantity,
    //             'reason', sm.reason,
    //             'movement_date', sm.movement_date,
    //             'restock_id', r.id,
    //             'restock_quantity', r.quantity,
    //             'price_buy', prices.price_buy,
    //             'price_sell', prices.price_sell,
    //             'restock_date', r.restock_date
    //           ) ORDER BY sm.movement_date
    //         )
    //         FROM stock_movements sm
    //         LEFT JOIN restocks r ON sm.restock_id = r.id
    //         LEFT JOIN LATERAL (
    //           SELECT
    //             COALESCE(
    //               (SELECT pp.price_buy
    //                FROM product_prices pp
    //                WHERE pp.restock_id = r.id
    //                ORDER BY pp.valid_from DESC
    //                LIMIT 1),
    //               (SELECT pp.price_buy
    //                FROM product_prices pp
    //                WHERE pp.product_id = p.id
    //                ORDER BY pp.valid_from ASC
    //                LIMIT 1)
    //             ) AS price_buy,
    //             COALESCE(
    //               (SELECT pp.price_sell
    //                FROM product_prices pp
    //                WHERE pp.restock_id = r.id
    //                ORDER BY pp.valid_from DESC
    //                LIMIT 1),
    //               (SELECT pp.price_sell
    //                FROM product_prices pp
    //                WHERE pp.product_id = p.id
    //                ORDER BY pp.valid_from ASC
    //                LIMIT 1)
    //             ) AS price_sell
    //         ) prices ON TRUE
    //         WHERE sm.product_id = p.id
    //           AND (r.restock_date BETWEEN $1::timestamp AND $2::timestamp OR r.restock_date IS NULL)
    //       )
    //     ) AS product_obj
    //     FROM products p
    //     WHERE p.is_active = true
    //     ${excludeEmpty ? `AND EXISTS (
    //         SELECT 1 FROM restocks r2
    //         WHERE r2.product_id = p.id
    //           AND (r2.restock_date BETWEEN $1::timestamp AND $2::timestamp)
    //       )` : ''}
    //   ) sub;
    // `;
    //QUERY with all the restocks existent
    const query = `
  SELECT json_build_object(
    'dateMin', $1::text,
    'dateMax', $2::text,
    'restocks', COALESCE(json_agg(product_obj ORDER BY product_obj->>'name'), '[]'::json)
  ) AS report
  FROM (
    SELECT json_build_object(
      'id', p.id,
      'name', p.name,
      'is_iva', p.is_iva,
      'productRestocks', (
        SELECT json_agg(
          json_build_object(
            'movement_id', sm.id,
            'movement_type', sm.movement_type,
            'movement_quantity', sm.quantity,
            'reason', sm.reason,
            'movement_date', sm.movement_date,
            'restock_id', r.id,
            'restock_quantity', r.quantity,
            'price_buy', prices.price_buy,
            'price_sell', prices.price_sell,
            'restock_date', r.restock_date
          ) ORDER BY sm.movement_date
        )
        FROM stock_movements sm
        LEFT JOIN restocks r ON sm.restock_id = r.id
        LEFT JOIN LATERAL (
          SELECT
            COALESCE(
              (SELECT pp.price_buy
               FROM product_prices pp
               WHERE pp.restock_id = r.id
               ORDER BY pp.valid_from DESC
               LIMIT 1),
              (SELECT pp.price_buy
               FROM product_prices pp
               WHERE pp.product_id = p.id
               ORDER BY pp.valid_from ASC
               LIMIT 1)
            ) AS price_buy,
            COALESCE(
              (SELECT pp.price_sell
               FROM product_prices pp
               WHERE pp.restock_id = r.id
               ORDER BY pp.valid_from DESC
               LIMIT 1),
              (SELECT pp.price_sell
               FROM product_prices pp
               WHERE pp.product_id = p.id
               ORDER BY pp.valid_from ASC
               LIMIT 1)
            ) AS price_sell
        ) prices ON TRUE
        WHERE sm.product_id = p.id
          AND r.restock_date BETWEEN $1::timestamp AND $2::timestamp
      )
    ) AS product_obj
    FROM products p
    WHERE p.is_active = true
    ${excludeEmpty ? `AND EXISTS (
        SELECT 1 FROM restocks r2
        WHERE r2.product_id = p.id
          AND r2.restock_date BETWEEN $1::timestamp AND $2::timestamp
      )` : ''}
  ) sub;
`;




    // Valores para la query (PostgreSQL safe parameters)
    const values = [start, end];
    const { rows } = await pool.query(query, values);

    // Fallback si no hay resultados
    if (!rows || rows.length === 0 || !rows[0].report) {
      return res.json({
        dateMin: start,
        dateMax: end,
        restocks: []
      });
    }

    // Enviamos el resultado
    res.json(rows[0].report);

  } catch (err) {
    console.error('Error generating report:', err.message);
    console.error('Query failed. Params:', { dateMin: req.body.dateMin, dateMax: req.body.dateMax });
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
