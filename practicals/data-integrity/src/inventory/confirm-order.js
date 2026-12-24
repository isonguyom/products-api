
const pool = require("../db");

async function confirmOrder(orderId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!/^[1-9]\d*$/.test(String(orderId))) {
      throw new Error("Invalid order ID");
    }

    // 1. Lock the order so two requests cannot confirm it simultaneously.
    const orderResult = await client.query(
      `SELECT id, status
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [orderId]
    );

    if (orderResult.rowCount === 0) {
      throw new Error("Order not found");
    }

    const order = orderResult.rows[0];

    if (order.status !== "pending") {
      throw new Error("Only pending orders can be confirmed");
    }

    // 2. Lock all reservations belonging to this order.
    const reservationResult = await client.query(
      `SELECT
         id,
         product_id,
         quantity,
         status,
         expires_at
       FROM inventory_reservations
       WHERE order_id = $1
       ORDER BY product_id
       FOR UPDATE`,
      [orderId]
    );

    const reservations = reservationResult.rows;

    if (reservations.length === 0) {
      throw new Error("Order has no inventory reservations");
    }

    // 3. Ensure every reservation is active and has not expired.
    for (const reservation of reservations) {
      if (reservation.status !== "active") {
        throw new Error("Order has an inactive reservation");
      }

      if (new Date(reservation.expires_at) <= new Date()) {
        throw new Error("Order reservation has expired");
      }
    }

    // 4. Verify that reservations match the order items.
    const itemsResult = await client.query(
      `SELECT product_id, quantity
       FROM order_items
       WHERE order_id = $1`,
      [orderId]
    );

    if (itemsResult.rowCount !== reservations.length) {
      throw new Error("Order items and reservations do not match");
    }

    for (const item of itemsResult.rows) {
      const reservation = reservations.find(
        (entry) =>
          String(entry.product_id) === String(item.product_id)
      );

      if (!reservation || reservation.quantity !== item.quantity) {
        throw new Error("Order items and reservations do not match");
      }
    }

    // 5. Lock the affected products in a consistent order.
    const productIds = reservations.map(
      (reservation) => String(reservation.product_id)
    );

    const productResult = await client.query(
      `SELECT id, total_stock, reserved_stock
       FROM products
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [productIds]
    );

    if (productResult.rowCount !== reservations.length) {
      throw new Error("One or more reserved products do not exist");
    }

    // 6. Convert reserved stock into deducted stock.
    for (const reservation of reservations) {
      const updateResult = await client.query(
        `UPDATE products
         SET total_stock = total_stock - $1,
             reserved_stock = reserved_stock - $1,
             updated_at = NOW()
         WHERE id = $2
           AND total_stock >= $1
           AND reserved_stock >= $1
         RETURNING id`,
        [reservation.quantity, reservation.product_id]
      );

      if (updateResult.rowCount !== 1) {
        throw new Error("Unable to deduct reserved inventory");
      }
    }

    // 7. Mark reservations as confirmed.
    await client.query(
      `UPDATE inventory_reservations
       SET status = 'confirmed',
           updated_at = NOW()
       WHERE order_id = $1`,
      [orderId]
    );

    // 8. Mark the order as confirmed.
    await client.query(
      `UPDATE orders
       SET status = 'confirmed',
           updated_at = NOW()
       WHERE id = $1`,
      [orderId]
    );

    await client.query("COMMIT");

    return {
      success: true,
      orderId: String(orderId),
      status: "confirmed",
      message: "Order confirmed and inventory deducted successfully",
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { confirmOrder };
