
const pool = require("./db");
const {
  processIdempotentPayment,
} = require("./idempotency");

async function runKeyReuseTest() {
  try {
    console.log("Starting idempotency key reuse test...\n");

    const modifiedRequest = {
      idempotencyKey: "payment-test-001",
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 6000,
    };

    try {
      await processIdempotentPayment(modifiedRequest);

      console.log("ERROR: Modified request was unexpectedly accepted.");
      process.exitCode = 1;
    } catch (error) {
      console.log("Request correctly rejected:");
      console.log(error.message);
    }

    const balances = await pool.query(
      `SELECT id, balance
       FROM wallets
       WHERE id IN (1, 2)
       ORDER BY id`
    );

    console.log("\nWallet balances after rejected request:");

    balances.rows.forEach((wallet) => {
      console.log(
        `Wallet ${wallet.id}: ₦${Number(wallet.balance).toLocaleString("en-NG")}`
      );
    });

    const transactionCount = await pool.query(
      `SELECT COUNT(*) AS total
       FROM transactions
       WHERE reference = $1`,
      ["0fb5304a-00b8-4649-a644-d37200f1ec37"]
    );

    console.log(
      "\nOriginal transaction count:",
      transactionCount.rows[0].total
    );
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runKeyReuseTest();
