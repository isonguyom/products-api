const pool = require("../db");

async function reserveStock(productId, quantity) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!Number.isInteger(productId) || productId <= 0) {
      throw new Error("Invalid product ID");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Quantity must be a positive integer");
    }

    const productResult = await client.query(
      `SELECT
         id,
         name,
         price,
         total_stock,
         reserved_stock
       FROM products
       WHERE id = $1
       FOR UPDATE`,
      [productId]
    );

    if (productResult.rowCount === 0) {
      throw new Error("Product not found");
    }

    const product = productResult.rows[0];

    const availableStock =
      product.total_stock - product.reserved_stock;

    if (availableStock < quantity) {
      throw new Error("Insufficient available stock");
    }

    const updateResult = await client.query(
      `UPDATE products
       SET reserved_stock = reserved_stock + $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING reserved_stock`,
      [quantity, productId]
    );

    await client.query("COMMIT");

    return {
      success: true,
      productId,
      productName: product.name,
      quantityReserved: quantity,
      remainingStock:
        product.total_stock - updateResult.rows[0].reserved_stock,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { reserveStock };
