const crypto = require("crypto");
const pool = require("./db");
const { transferMoney } = require("./transfer");

function createRequestHash({ senderWalletId, receiverWalletId, amount }) {
  const requestData = JSON.stringify({
    senderWalletId,
    receiverWalletId,
    amount,
  });

  return crypto
    .createHash("sha256")
    .update(requestData)
    .digest("hex");
}

async function processIdempotentPayment({
  idempotencyKey,
  senderWalletId,
  receiverWalletId,
  amount,
}) {
  if (!idempotencyKey || typeof idempotencyKey !== "string") {
    throw new Error("A valid idempotency key is required");
  }

  const requestHash = createRequestHash({
    senderWalletId,
    receiverWalletId,
    amount,
  });

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Attempt to claim this idempotency key.
    const claimResult = await client.query(
      `INSERT INTO idempotency_keys (
         idempotency_key,
         request_hash,
         status
       )
       VALUES ($1, $2, 'processing')
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
      [idempotencyKey, requestHash]
    );

    // A previous request already owns this key.
    if (claimResult.rowCount === 0) {
      const existingResult = await client.query(
        `SELECT request_hash, status, response
         FROM idempotency_keys
         WHERE idempotency_key = $1`,
        [idempotencyKey]
      );

      const existing = existingResult.rows[0];

      if (existing.request_hash !== requestHash) {
        throw new Error(
          "Idempotency key has already been used with different payment details"
        );
      }

      if (existing.status === "completed") {
        await client.query("COMMIT");

        return {
          success: true,
          replayed: true,
          response: existing.response,
        };
      }

      throw new Error(
        `Payment request is already ${existing.status}`
      );
    }

    // Process the transfer using the same PostgreSQL transaction.
    const paymentResult = await transferMoney(
      {
        senderWalletId,
        receiverWalletId,
        amount,
      },
      client
    );

    // Store the original response.
    await client.query(
      `UPDATE idempotency_keys
       SET status = 'completed',
           response = $1,
           updated_at = NOW()
       WHERE idempotency_key = $2`,
      [JSON.stringify(paymentResult), idempotencyKey]
    );

    await client.query("COMMIT");

    return {
      success: true,
      replayed: false,
      response: paymentResult,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  processIdempotentPayment,
};
