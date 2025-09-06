const express = require('express');
const router = express.Router();
const pool = require('../database');

// POST restock a product (add inventory)

// POST /restocks - add stock for a product
router.post('/', async (req, res) => {
  const { product_id, quantity, unit_cost, unit_price, supplier, reason, date } = req.body;

  console.log("RESTOCK BODY:", req.body);

  if (!product_id || quantity === undefined || unit_cost === undefined || !date || unit_price === undefined) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Insert into restocks
    const insertRestockQuery = `
      INSERT INTO restocks (product_id, quantity, unit_cost, supplier,restock_date)
      VALUES ($1, $2, $3, $4,$5)
      RETURNING *;
    `;
    const restockResult = await client.query(insertRestockQuery, [product_id, quantity, unit_cost, supplier, date]);
    const restock = restockResult.rows[0];


    // 2. Insert stock movement
    const insertMovementQuery = `
      INSERT INTO stock_movements (product_id, movement_type, quantity, reason, movement_date)
      VALUES ($1, 'IN', $2, $3,$4)
    `;
    await client.query(insertMovementQuery, [product_id, quantity, reason || (`restock from ${supplier || 'unknown supplier'}`), date]);

    // 3. Update current_quantity in products
    const updateProductQuery = `
      UPDATE products
      SET current_quantity = current_quantity + $1
      WHERE id = $2
      RETURNING *;
    `;
    const productResult = await client.query(updateProductQuery, [quantity, product_id]);
    const product = productResult.rows[0];


    // CHANGE LOGIC FRONT SHOULD HANDLE THIS, AND MAKE ANOTHER API CALL TO UPDATE PRICE 

    // 4. Check if prices changed
    const lastPriceQuery = `
  SELECT price_buy, price_sell
  FROM product_prices
  WHERE product_id = $1
  ORDER BY valid_from DESC
  LIMIT 1;
`;
    const lastPriceResult = await client.query(lastPriceQuery, [product_id]);
    

    const lastPriceBuy = lastPriceResult.rows[0]?.price_buy;
    const lastPriceSell = lastPriceResult.rows[0]?.price_sell;


    // 🔹 Convert to Number para evitar strings de Postgres
    const newPriceBuy = Number(unit_cost);
    const newPriceSell = Number(unit_price);

    

    // 🔹 Verificamos si alguno cambió
    const buyChanged = lastPriceBuy === undefined || Number(lastPriceBuy) !== newPriceBuy;
    const sellChanged = lastPriceSell === undefined || Number(lastPriceSell) !== newPriceSell;

    if (buyChanged || sellChanged) {
      // Insert new prices into history
      const insertPriceQuery = `
    INSERT INTO product_prices (product_id, price_buy, price_sell,restock_id)
    VALUES ($1, $2, $3,$4)   
  `;
      await client.query(insertPriceQuery, [product_id, newPriceBuy, newPriceSell,restock.id]);
    }


    await client.query('COMMIT');

    res.status(201).json({
      message: 'Restock added successfully',
      restock,
      product
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error adding restock:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// GET restock history for a product
router.get('/product/:product_id', async (req, res) => {
  try {
    const { product_id } = req.params;

    const result = await pool.query(
      'SELECT * FROM restocks WHERE product_id = $1 ORDER BY restock_date DESC',
      [product_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch restock history' });
  }
});

// GET all recent restocks
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, p.name as product_name 
      FROM restocks r 
      JOIN products p ON r.product_id = p.id 
      ORDER BY r.restock_date DESC 
      LIMIT 20
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch restocks' });
  }
});

module.exports = router;