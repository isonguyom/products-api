
const pool = require("./db");
const { transferMoney } = require("./transfer");

async function main() {
  try {
    console.log("Initiating wallet transfer...\n");

    const result = await transferMoney({
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 15000,
    });

    console.log("Transfer Result:");
    console.log(result);

    const balances = await pool.query(`
      SELECT
        u.full_name,
        w.id AS wallet_id,
        w.balance,
        w.currency
      FROM wallets w
      JOIN users u ON u.id = w.user_id
      ORDER BY w.id
    `);

    console.log("\nUpdated Wallet Balances:");
    console.table(balances.rows);

    const ledger = await pool.query(`
      SELECT
        transaction_id,
        wallet_id,
        entry_type,
        amount,
        currency
      FROM ledger_entries
      ORDER BY id
    `);

    console.log("\nLedger Entries:");
    console.table(ledger.rows);

  } catch (error) {
    console.error("\nTransfer Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
