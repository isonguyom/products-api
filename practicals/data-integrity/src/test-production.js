const assert = require("node:assert/strict");
const pool = require("./db");
const { processIdempotentPayment } = require("./idempotency");
const { transferMoney } = require("./transfer");

async function main() {
  const idempotencyKey = `production-test-${Date.now()}`;

  try {
    console.log("\n1. Testing successful payment and idempotency");

    const request = {
      idempotencyKey,
      senderWalletId: 1,
      receiverWalletId: 2,
      amount: 100,
    };

    const first = await processIdempotentPayment(request);
    const duplicate = await processIdempotentPayment(request);

    assert.equal(first.success, true);
    assert.equal(duplicate.replayed, true);
    assert.equal(
      first.response.reference,
      duplicate.response.reference
    );

    console.log("PASS: Duplicate request did not create another payment.");

    console.log("\n2. Testing insufficient funds rollback");

    const before = await pool.query(`
      SELECT id, balance
      FROM wallets
      WHERE id IN (1, 2)
      ORDER BY id
    `);

    const transactionCountBefore = await pool.query(
      "SELECT COUNT(*) FROM transactions"
    );

    const ledgerCountBefore = await pool.query(
      "SELECT COUNT(*) FROM ledger_entries"
    );

    const outboxCountBefore = await pool.query(
      "SELECT COUNT(*) FROM outbox_events"
    );

    await assert.rejects(
      transferMoney({
        senderWalletId: 1,
        receiverWalletId: 2,
        amount: 100000000,
      }),
      /insufficient funds/i
    );

    const after = await pool.query(`
      SELECT id, balance
      FROM wallets
      WHERE id IN (1, 2)
      ORDER BY id
    `);

    assert.deepEqual(after.rows, before.rows);

    const transactionCountAfter = await pool.query(
      "SELECT COUNT(*) FROM transactions"
    );

    const ledgerCountAfter = await pool.query(
      "SELECT COUNT(*) FROM ledger_entries"
    );

    const outboxCountAfter = await pool.query(
      "SELECT COUNT(*) FROM outbox_events"
    );

    assert.equal(
      transactionCountAfter.rows[0].count,
      transactionCountBefore.rows[0].count
    );

    assert.equal(
      ledgerCountAfter.rows[0].count,
      ledgerCountBefore.rows[0].count
    );

    assert.equal(
      outboxCountAfter.rows[0].count,
      outboxCountBefore.rows[0].count
    );

    console.log("PASS: Failed transfer left no partial changes.");

    console.log("\n3. Testing ledger and outbox consistency");

    const integrity = await pool.query(
      `SELECT
         (SELECT COUNT(*)
          FROM ledger_entries
          WHERE transaction_id = $1) AS ledger_count,
         (SELECT COUNT(*)
          FROM outbox_events
          WHERE event_type = 'transfer.completed'
            AND payload->>'transactionId' = $1::text) AS event_count`,
      [first.response.transactionId]
    );

    assert.equal(integrity.rows[0].ledger_count, "2");
    assert.equal(integrity.rows[0].event_count, "1");

    console.log("PASS: Payment has two ledger entries and one outbox event.");

    console.log("\nALL PRODUCTION INTEGRATION TESTS PASSED.");
  } catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
