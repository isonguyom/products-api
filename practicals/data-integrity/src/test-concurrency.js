const pool = require("./db");
const { transferMoney } = require("./transfer");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runConcurrencyTest() {
  const lockClient = await pool.connect();

  try {
    console.log("Starting concurrency test...\n");

    // Step 1: Begin a transaction that holds Alice's wallet lock.
    await lockClient.query("BEGIN");

    await lockClient.query(
      "SELECT id FROM wallets WHERE id = $1 FOR UPDATE",
      [1],
    );

    console.log("Test transaction acquired Alice's wallet lock.");

    // Step 2: Launch both transfers while the lock is held.
    console.log("Launching both transfer requests...\n");

    const requestA = transferMoney({
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 60000,
    });

    const requestB = transferMoney({
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 50000,
    });

    // Give both requests time to reach the locked wallet.
    await delay(1000);

    console.log("Releasing Alice's wallet lock...\n");

    // Step 3: Release the lock so the requests can proceed.
    await lockClient.query("COMMIT");

    // Step 4: Wait for both requests to finish.
    const results = await Promise.allSettled([requestA, requestB]);

    results.forEach((result, index) => {
      const requestName =
        index === 0 ? "Request A (₦60,000)" : "Request B (₦50,000)";

      if (result.status === "fulfilled") {
        console.log(`${requestName}: SUCCESS`);
        console.log("Transaction ID:", result.value.transactionId);
        console.log("Reference:", result.value.reference);
      } else {
        console.log(`${requestName}: FAILED`);
        console.log("Reason:", result.reason.message);
      }

      console.log("");
    });

    // Step 5: Display the final wallet balances.
    const balances = await pool.query(
      `SELECT id, balance
       FROM wallets
       WHERE id IN (1, 2)
       ORDER BY id`,
    );

    console.log("Final wallet balances:");

    balances.rows.forEach((wallet) => {
      console.log(
        `Wallet ${wallet.id}: ₦${Number(wallet.balance).toLocaleString("en-NG")}`,
      );
    });

    const total = balances.rows.reduce(
      (sum, wallet) => sum + Number(wallet.balance),
      0,
    );

    console.log(`\nTotal money: ₦${total.toLocaleString("en-NG")}`);
  } catch (error) {
    await lockClient.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    lockClient.release();
    await pool.end();
  }
}

runConcurrencyTest().catch((error) => {
  console.error("Concurrency test failed:", error);
  process.exitCode = 1;
});
