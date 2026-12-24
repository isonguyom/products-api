
const pool = require("./db");
const {
  processIdempotentPayment,
} = require("./idempotency");

async function runIdempotencyTest() {
  try {
    console.log("Starting idempotency test...\n");

    const paymentRequest = {
      idempotencyKey: "payment-test-001",
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 5000,
    };

    // First request
    console.log("Submitting first payment request...");

    const firstResult = await processIdempotentPayment(
      paymentRequest
    );

    console.log("First request:", firstResult);

    // Second request using the same key and payment details
    console.log("\nSubmitting duplicate payment request...");

    const secondResult = await processIdempotentPayment(
      paymentRequest
    );

    console.log("Second request:", secondResult);

    // Verify wallet balances
    const balances = await pool.query(
      `SELECT id, balance
       FROM wallets
       WHERE id IN (1, 2)
       ORDER BY id`
    );

    console.log("\nFinal wallet balances:");

    balances.rows.forEach((wallet) => {
      console.log(
        `Wallet ${wallet.id}: ₦${Number(wallet.balance).toLocaleString("en-NG")}`
      );
    });

    // Verify number of transactions
    const transactionCount = await pool.query(
      `SELECT COUNT(*) AS total
       FROM transactions
       WHERE reference = $1`,
      [firstResult.response.reference]
    );

    console.log(
      "\nTransactions created:",
      transactionCount.rows[0].total
    );

    // Verify idempotency record
    const idempotencyRecord = await pool.query(
      `SELECT idempotency_key, status, response
       FROM idempotency_keys
       WHERE idempotency_key = $1`,
      [paymentRequest.idempotencyKey]
    );

    console.log(
      "\nIdempotency record:",
      idempotencyRecord.rows[0]
    );
  } catch (error) {
    console.error("Idempotency test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runIdempotencyTest();
