
const pool = require("./db");
const {
  processIdempotentPayment,
} = require("./idempotency");

async function runFailureTest() {
  try {
    console.log("Starting idempotency failure test...\n");

    const paymentRequest = {
      idempotencyKey: "payment-failure-001",
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 100000,
    };

    const before = await pool.query(
      "SELECT COUNT(*) AS total FROM transactions"
    );

    console.log("Transactions before:", before.rows[0].total);

    try {
      await processIdempotentPayment(paymentRequest);

      throw new Error("Unexpected success: payment should have failed");
    } catch (error) {
      if (error.message.startsWith("Unexpected success")) {
        throw error;
      }

      console.log("Payment correctly rejected:");
      console.log(error.message);
    }

    const after = await pool.query(
      "SELECT COUNT(*) AS total FROM transactions"
    );

    const idempotencyRecord = await pool.query(
      `SELECT *
       FROM idempotency_keys
       WHERE idempotency_key = $1`,
      [paymentRequest.idempotencyKey]
    );

    const balances = await pool.query(
      `SELECT id, balance
       FROM wallets
       WHERE id IN (1, 2)
       ORDER BY id`
    );

    console.log("\nTransactions after:", after.rows[0].total);

    console.log(
      "Idempotency records created:",
      idempotencyRecord.rowCount
    );

    console.log("\nFinal wallet balances:");

    balances.rows.forEach((wallet) => {
      console.log(
        `Wallet ${wallet.id}: ₦${Number(wallet.balance).toLocaleString("en-NG")}`
      );
    });

    if (
      before.rows[0].total !== after.rows[0].total ||
      idempotencyRecord.rowCount !== 0
    ) {
      throw new Error("Rollback verification failed");
    }

    console.log("\nFailure rollback test passed.");
  } catch (error) {
    console.error("\nTest failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runFailureTest();
