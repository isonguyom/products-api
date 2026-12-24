
const pool = require("./db");
const {
  processIdempotentPayment,
} = require("./idempotency");

async function runConcurrentIdempotencyTest() {
  try {
    console.log("Starting concurrent idempotency test...\n");

    const paymentRequest = {
      idempotencyKey: "payment-concurrent-001",
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 3000,
    };

    console.log("Launching two identical requests simultaneously...\n");

    const results = await Promise.all([
      processIdempotentPayment(paymentRequest),
      processIdempotentPayment(paymentRequest),
    ]);

    results.forEach((result, index) => {
      console.log(`Request ${index + 1}:`);
      console.log("Success:", result.success);
      console.log("Replayed:", result.replayed);
      console.log("Reference:", result.response.reference);
      console.log("Transaction ID:", result.response.transactionId);
      console.log("");
    });

    // Verify both requests returned the same transaction reference.
    const sameReference =
      results[0].response.reference ===
      results[1].response.reference;

    console.log("Same transaction reference:", sameReference);

    // Verify only one transaction was created.
    const transactionCount = await pool.query(
      `SELECT COUNT(*) AS total
       FROM transactions
       WHERE reference = $1`,
      [results[0].response.reference]
    );

    console.log(
      "Transactions created:",
      transactionCount.rows[0].total
    );

    // Verify final wallet balances.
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

    if (
      !sameReference ||
      transactionCount.rows[0].total !== "1" ||
      results.filter((result) => result.replayed).length !== 1
    ) {
      throw new Error("Concurrent idempotency test failed");
    }

    console.log("\nConcurrent idempotency test passed.");
  } catch (error) {
    console.error("\nTest failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runConcurrentIdempotencyTest();
