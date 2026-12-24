
const pool = require("./db");
const { transferMoney } = require("./transfer");

async function main() {
  try {
    console.log("Testing insufficient funds...\n");

    try {
      await transferMoney({
        senderWalletId: 1,
        receiverWalletId: 2,
        amount: 100000,
      });

      console.log("Unexpected: Transfer succeeded!");
    } catch (error) {
      console.log("Expected transfer failure:");
      console.log(error.message);
    }

    // Check wallet balances after the failed transfer
    const balances = await pool.query(`
      SELECT
        u.full_name,
        w.balance
      FROM wallets w
      JOIN users u ON u.id = w.user_id
      ORDER BY w.id
    `);

    console.log("\nWallet Balances After Failed Transfer:");
    console.table(balances.rows);

    // Check that no additional transaction was recorded
    const transactions = await pool.query(`
      SELECT COUNT(*) AS total
      FROM transactions
    `);

    const ledger = await pool.query(`
      SELECT COUNT(*) AS total
      FROM ledger_entries
    `);

    console.log("Total transactions:", transactions.rows[0].total);
    console.log("Total ledger entries:", ledger.rows[0].total);

  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
