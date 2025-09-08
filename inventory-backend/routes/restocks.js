const express = require('express');
const router = express.Router();
const pool = require('../database');

// POST restock a product (add inventory)

// POST /restocks - add stock for a product
router.post('/', async (req, res) => {
  const { product_id, quantity, unit_cost, unit_price, supplier, reason, date } = req.body;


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
      INSERT INTO stock_movements (product_id, movement_type, quantity, reason, movement_date,restock_id)
      VALUES ($1, 'IN', $2, $3,$4,$5)
    `;
    await client.query(insertMovementQuery, [product_id, quantity, reason || (`restock from ${supplier || 'unknown supplier'}`), date, restock.id]);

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
      await client.query(insertPriceQuery, [product_id, newPriceBuy, newPriceSell, restock.id]);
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

// POST /invoices - create invoice with multiple restocks
router.post('/invoices', async (req, res) => {
  const { supplier, subtotal, tax, total, notes, date, restocks } = req.body;

  if (!supplier || !subtotal || !total || !Array.isArray(restocks) || restocks.length === 0) {
    return res.status(400).json({ error: 'Missing required fields or restock list' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Insert into purchase_invoices (header)
    const insertInvoiceQuery = `
      INSERT INTO purchase_invoices (supplier, invoice_date, subtotal, tax, total, notes)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const invoiceResult = await client.query(insertInvoiceQuery, [
      supplier,
      date || new Date(),
      subtotal,
      tax,
      total,
      notes
    ]);
    const invoice = invoiceResult.rows[0];

    // 2. Loop over each restock in the array
    for (const item of restocks) {
      const { product_id, quantity, unit_cost, unit_price, reason } = item;

      if (!product_id || quantity === undefined || unit_cost === undefined || unit_price === undefined) {
        throw new Error('Missing required product fields in restock item');
      }

      // 2.1 Insert into purchase_invoice_lines
      const insertLineQuery = `
        INSERT INTO purchase_invoice_lines (invoice_id, product_id, quantity, unit_cost)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;
      const lineResult = await client.query(insertLineQuery, [
        invoice.id,
        product_id,
        quantity,
        unit_cost
      ]);
      const line = lineResult.rows[0];

      // 2.2 Insert into restocks (linking invoice)
      const insertRestockQuery = `
        INSERT INTO restocks (product_id, quantity, unit_cost, supplier, restock_date, invoice_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
      `;
      const restockResult = await client.query(insertRestockQuery, [
        product_id,
        quantity,
        unit_cost,
        supplier,
        date || new Date(),
        invoice.id
      ]);
      const restock = restockResult.rows[0];

      // 2.3 Insert stock movement
      const insertMovementQuery = `
        INSERT INTO stock_movements (product_id, movement_type, quantity, reason, movement_date, restock_id)
        VALUES ($1, 'IN', $2, $3, $4, $5)
      `;
      await client.query(insertMovementQuery, [
        product_id,
        quantity,
        reason || `Restock from invoice #${invoice.id}`,
        date || new Date(),
        restock.id
      ]);

      // 2.4 Update product current_quantity
      await client.query(
        `UPDATE products SET current_quantity = current_quantity + $1 WHERE id = $2`,
        [quantity, product_id]
      );

      // 2.5 Handle product prices history
      const lastPriceQuery = `
        SELECT price_buy, price_sell
        FROM product_prices
        WHERE product_id = $1
        ORDER BY valid_from DESC
        LIMIT 1;
      `;
      const lastPriceResult = await client.query(lastPriceQuery, [product_id]);
      const lastPrice = lastPriceResult.rows[0];

      const newPriceBuy = Number(unit_cost);
      const newPriceSell = Number(unit_price);

      if (!lastPrice || lastPrice.price_buy !== newPriceBuy || lastPrice.price_sell !== newPriceSell) {
        await client.query(
          `INSERT INTO product_prices (product_id, price_buy, price_sell, restock_id)
           VALUES ($1, $2, $3, $4)`,
          [product_id, newPriceBuy, newPriceSell, restock.id]
        );
      }
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Invoice and restocks created successfully',
      invoice
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating invoice with restocks:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});






module.exports = router;