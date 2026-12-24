const pool = require("./db");
const { randomUUID } = require("crypto");

async function reverseTransfer(originalTransactionId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!/^[1-9]\d*$/.test(String(originalTransactionId))) {
      throw new Error("Invalid transaction ID");
    }

    // 1. Lock the original transaction.
    const originalResult = await client.query(
      `SELECT
         id,
         sender_wallet_id,
         receiver_wallet_id,
         amount,
         currency,
         status
       FROM transactions
       WHERE id = $1
       FOR UPDATE`,
      [originalTransactionId]
    );

    if (originalResult.rowCount !== 1) {
      throw new Error("Original transaction not found");
    }

    const original = originalResult.rows[0];

    if (original.status !== "successful") {
      throw new Error("Only successful transactions can be reversed");
    }

    // 2. Lock both wallets in ascending ID order.
    const walletIds = [
      String(original.sender_wallet_id),
      String(original.receiver_wallet_id),
    ].sort();

    const walletResult = await client.query(
      `SELECT id, balance, currency
       FROM wallets
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [walletIds]
    );

    if (walletResult.rowCount !== 2) {
      throw new Error("One or more wallets do not exist");
    }

    const senderWallet = walletResult.rows.find(
      (wallet) =>
        String(wallet.id) === String(original.sender_wallet_id)
    );

    const receiverWallet = walletResult.rows.find(
      (wallet) =>
        String(wallet.id) === String(original.receiver_wallet_id)
    );

    if (
      senderWallet.currency.trim() !== original.currency.trim() ||
      receiverWallet.currency.trim() !== original.currency.trim()
    ) {
      throw new Error("Wallet and transaction currencies do not match");
    }

    // 3. Verify the original ledger entries.
    const ledgerResult = await client.query(
      `SELECT wallet_id, entry_type, amount, currency
       FROM ledger_entries
       WHERE transaction_id = $1
       ORDER BY id`,
      [originalTransactionId]
    );

    const debit = ledgerResult.rows.find(
      (entry) =>
        String(entry.wallet_id) === String(original.sender_wallet_id) &&
        entry.entry_type === "debit"
    );

    const credit = ledgerResult.rows.find(
      (entry) =>
        String(entry.wallet_id) === String(original.receiver_wallet_id) &&
        entry.entry_type === "credit"
    );

    if (
      ledgerResult.rowCount !== 2 ||
      !debit ||
      !credit ||
      Number(debit.amount) !== Number(original.amount) ||
      Number(credit.amount) !== Number(original.amount) ||
      debit.currency.trim() !== original.currency.trim() ||
      credit.currency.trim() !== original.currency.trim()
    ) {
      throw new Error("Original ledger entries are invalid");
    }

    // 4. Verify that the receiver can fund the reversal.
    if (Number(receiverWallet.balance) < Number(original.amount)) {
      throw new Error(
        "Receiver has insufficient balance for reversal"
      );
    }

    // 5. Debit the original receiver.
    const debitResult = await client.query(
      `UPDATE wallets
       SET balance = balance - $1
       WHERE id = $2
         AND balance >= $1
       RETURNING id`,
      [original.amount, original.receiver_wallet_id]
    );

    if (debitResult.rowCount !== 1) {
      throw new Error("Unable to debit receiver wallet");
    }

    // 6. Credit the original sender.
    const creditResult = await client.query(
      `UPDATE wallets
       SET balance = balance + $1
       WHERE id = $2
       RETURNING id`,
      [original.amount, original.sender_wallet_id]
    );

    if (creditResult.rowCount !== 1) {
      throw new Error("Unable to credit sender wallet");
    }

    // 7. Create a separate reversal transaction.
    const reversalReference = randomUUID();

    const reversalResult = await client.query(
      `INSERT INTO transactions (
         reference,
         sender_wallet_id,
         receiver_wallet_id,
         amount,
         currency,
         status,
         description,
         reversal_of
       )
       VALUES ($1, $2, $3, $4, $5, 'successful', $6, $7)
       RETURNING id`,
      [
        reversalReference,
        original.receiver_wallet_id,
        original.sender_wallet_id,
        original.amount,
        original.currency,
        `Reversal of transaction ${originalTransactionId}`,
        originalTransactionId,
      ]
    );

    const reversalId = reversalResult.rows[0].id;

    // 8. Record the reversal's debit and credit entries.
    await client.query(
      `INSERT INTO ledger_entries (
         transaction_id,
         wallet_id,
         entry_type,
         amount,
         currency
       )
       VALUES
         ($1, $2, 'debit', $3, $4),
         ($1, $5, 'credit', $3, $4)`,
      [
        reversalId,
        original.receiver_wallet_id,
        original.amount,
        original.currency,
        original.sender_wallet_id,
      ]
    );

    // 9. Mark the original transaction as reversed.
    await client.query(
      `UPDATE transactions
       SET status = 'reversed'
       WHERE id = $1`,
      [originalTransactionId]
    );

    await client.query("COMMIT");

    return {
      success: true,
      originalTransactionId: String(originalTransactionId),
      reversalTransactionId: String(reversalId),
      reversalReference,
      amount: original.amount,
      currency: original.currency,
      status: "successful",
      message: "Transfer reversed successfully",
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { reverseTransfer };
