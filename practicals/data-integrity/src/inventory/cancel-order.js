
const pool = require("../db");

async function cancelOrder(orderId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!/^[1-9]\d*$/.test(String(orderId))) {
      throw new Error("Invalid order ID");
    }

    // 1. Lock the order.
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
      throw new Error("Only pending orders can be cancelled");
    }

    // 2. Lock the order's reservations.
    const reservationResult = await client.query(
      `SELECT id, product_id, quantity, status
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

    // 3. Every reservation must still be active.
    for (const reservation of reservations) {
      if (reservation.status !== "active") {
        throw new Error("Order has an inactive reservation");
      }
    }

    // 4. Lock affected products in a consistent order.
    const productIds = reservations.map(
      (reservation) => String(reservation.product_id)
    );

    const productResult = await client.query(
      `SELECT id
       FROM products
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [productIds]
    );

    if (productResult.rowCount !== reservations.length) {
      throw new Error("One or more reserved products do not exist");
    }

    // 5. Release each reservation.
    for (const reservation of reservations) {
      const updateResult = await client.query(
        `UPDATE products
         SET reserved_stock = reserved_stock - $1,
             updated_at = NOW()
         WHERE id = $2
           AND reserved_stock >= $1
         RETURNING id`,
        [reservation.quantity, reservation.product_id]
      );

      if (updateResult.rowCount !== 1) {
        throw new Error("Unable to release reserved inventory");
      }
    }

    // 6. Mark reservations as released.
    await client.query(
      `UPDATE inventory_reservations
       SET status = 'released',
           updated_at = NOW()
       WHERE order_id = $1`,
      [orderId]
    );

    // 7. Cancel the order.
    await client.query(
      `UPDATE orders
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1`,
      [orderId]
    );

    await client.query("COMMIT");

    return {
      success: true,
      orderId: String(orderId),
      status: "cancelled",
      message: "Order cancelled and inventory released successfully",
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { cancelOrder };
