const pool = require("../db");

async function createOrder({ customerId, items }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!Number.isInteger(customerId) || customerId <= 0) {
      throw new Error("Invalid customer ID");
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Order must contain at least one item");
    }

    for (const item of items) {
      if (
        !Number.isInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        throw new Error("Invalid product ID or quantity");
      }
    }

    const productIds = items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      throw new Error("Duplicate products are not allowed");
    }

    const productResult = await client.query(
      `SELECT
         id,
         name,
         price,
         total_stock,
         reserved_stock
       FROM products
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [productIds],
    );

    if (productResult.rowCount !== items.length) {
      throw new Error("One or more products do not exist");
    }

    const products = productResult.rows;

    for (const item of items) {
      const product = products.find((p) => Number(p.id) === item.productId);

      const availableStock = product.total_stock - product.reserved_stock;

      if (availableStock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
    }

    const orderResult = await client.query(
      `INSERT INTO orders (
         customer_id,
         status,
         total_amount
       )
       VALUES ($1, 'pending', 0)
       RETURNING id`,
      [customerId],
    );

    const orderId = orderResult.rows[0].id;

    for (const item of items) {
      const product = products.find((p) => Number(p.id) === item.productId);

      await client.query(
        `INSERT INTO order_items (
           order_id,
           product_id,
           quantity,
           unit_price,
           subtotal
         )
         VALUES (
           $1,
           $2,
           $3,
           $4,
           $4::numeric * ($3::integer)::numeric
         )`,
        [orderId, item.productId, item.quantity, product.price],
      );

      await client.query(
        `UPDATE products
         SET reserved_stock = reserved_stock + $1,
             updated_at = NOW()
         WHERE id = $2`,
        [item.quantity, item.productId],
      );


      await client.query(
        `INSERT INTO inventory_reservations (
           order_id,
           product_id,
           quantity,
           status,
           expires_at
         )
         VALUES (
           $1,
           $2,
           $3,
           'active',
           NOW() + INTERVAL '15 minutes'
         )`,
        [orderId, item.productId, item.quantity],
      );
    }

    const totalResult = await client.query(
      `SELECT COALESCE(SUM(subtotal), 0) AS total_amount
       FROM order_items
       WHERE order_id = $1`,
      [orderId],
    );

    const totalAmount = totalResult.rows[0].total_amount;

    await client.query(
      `UPDATE orders
       SET total_amount = $1,
           updated_at = NOW()
       WHERE id = $2`,
      [totalAmount, orderId],
    );

    await client.query("COMMIT");

    return {
      success: true,
      orderId,
      customerId,
      status: "pending",
      totalAmount,
      items,
      message: "Order created and inventory reserved successfully",
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { createOrder };
