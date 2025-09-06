// handlers/stockHandler.js
async function handleStockMovement(client, {
  product_id,
  movement_type, // 'IN', 'OUT', 'ADJUST'
  quantity,
  reason,
  setAbsolute = false, // si true -> se reemplaza el quantity en products
  oldQuantity = null,  // solo útil para ajuste
}) {
  // 1. Insertar movimiento
  await client.query(
    `INSERT INTO stock_movements (product_id, movement_type, quantity, reason)
     VALUES ($1, $2, $3, $4)`,
    [product_id, movement_type, quantity, reason]
  );

  // 2. Actualizar producto
  let productResult;
  if (setAbsolute) {
    // update directo (caso ajuste manual)
    productResult = await client.query(
      `UPDATE products
       SET current_quantity = $1
       WHERE id = $2
       RETURNING *`,
      [quantity, product_id]
    );
  } else {
    // suma/resta (caso entrada o salida)
    productResult = await client.query(
      `UPDATE products
       SET current_quantity = current_quantity + $1
       WHERE id = $2
       RETURNING *`,
      [quantity, product_id]
    );
  } 

  return productResult.rows[0];
}

module.exports = { handleStockMovement };
