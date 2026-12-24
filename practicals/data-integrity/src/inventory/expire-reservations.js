const pool = require("../db");

async function expireReservations() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find pending orders with at least one expired active reservation.
    // Lock orders in a consistent order.
    const orderResult = await client.query(
      `SELECT o.id
   FROM orders o
   WHERE o.status = 'pending'
     AND EXISTS (
       SELECT 1
       FROM inventory_reservations r
       WHERE r.order_id = o.id
         AND r.status = 'active'
         AND r.expires_at <= NOW()
     )
   ORDER BY o.id
   FOR UPDATE OF o`,
    );

    const orderIds = orderResult.rows.map((row) => String(row.id));

    if (orderIds.length === 0) {
      await client.query("COMMIT");

      return {
        success: true,
        expiredOrders: [],
        message: "No expired reservations found",
      };
    }

    // 2. Lock active reservations belonging to those orders.
    const reservationResult = await client.query(
      `SELECT
         id,
         order_id,
         product_id,
         quantity,
         expires_at
       FROM inventory_reservations
       WHERE order_id = ANY($1::bigint[])
         AND status = 'active'
       ORDER BY product_id, order_id
       FOR UPDATE`,
      [orderIds],
    );

    const reservations = reservationResult.rows;

    // 3. Lock affected products in a consistent order.
    const productIds = [
      ...new Set(
        reservations.map((reservation) => String(reservation.product_id)),
      ),
    ];

    const productResult = await client.query(
      `SELECT id
       FROM products
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [productIds],
    );

    if (productResult.rowCount !== productIds.length) {
      throw new Error("One or more reserved products do not exist");
    }

    // 4. Release inventory for each active reservation.
    for (const reservation of reservations) {
      const updateResult = await client.query(
        `UPDATE products
         SET reserved_stock = reserved_stock - $1,
             updated_at = NOW()
         WHERE id = $2
           AND reserved_stock >= $1
         RETURNING id`,
        [reservation.quantity, reservation.product_id],
      );

      if (updateResult.rowCount !== 1) {
        throw new Error("Unable to release expired inventory");
      }
    }

    // 5. Mark reservations as expired.
    await client.query(
      `UPDATE inventory_reservations
       SET status = 'expired',
           updated_at = NOW()
       WHERE id = ANY($1::bigint[])`,
      [reservations.map((reservation) => String(reservation.id))],
    );

    // 6. Mark affected pending orders as expired.
    await client.query(
      `UPDATE orders
       SET status = 'expired',
           updated_at = NOW()
       WHERE id = ANY($1::bigint[])
         AND status = 'pending'`,
      [orderIds],
    );

    await client.query("COMMIT");

    return {
      success: true,
      expiredOrders: orderIds,
      expiredReservations: reservations.length,
      message: "Expired reservations released successfully",
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { expireReservations };
