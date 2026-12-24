
const pool = require("./db");
const { randomUUID } = require("crypto");

async function transferMoney(
  {
    senderWalletId,
    receiverWalletId,
    amount,
  },
  existingClient = null
) {
  const ownsClient = !existingClient;
  const client = existingClient || await pool.connect();

  try {
    if (ownsClient) {
      await client.query("BEGIN");
    }

    // 1. Validate transfer amount.
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Transfer amount must be positive");
    }

    // 2. Lock wallets in a consistent order.
    const walletIds = [
      senderWalletId,
      receiverWalletId,
    ].sort((a, b) => a - b);

    const walletResult = await client.query(
      `SELECT id, currency, balance
       FROM wallets
       WHERE id = ANY($1::bigint[])
       ORDER BY id
       FOR UPDATE`,
      [walletIds]
    );

    if (walletResult.rowCount !== 2) {
      throw new Error("One or both wallets do not exist");
    }

    const wallets = walletResult.rows;

    const sender = wallets.find(
      (wallet) => Number(wallet.id) === senderWalletId
    );

    const receiver = wallets.find(
      (wallet) => Number(wallet.id) === receiverWalletId
    );

    if (!sender || !receiver) {
      throw new Error("Invalid wallet selection");
    }

    if (senderWalletId === receiverWalletId) {
      throw new Error("Cannot transfer to the same wallet");
    }

    // 3. Validate currency.
    if (sender.currency !== receiver.currency) {
      throw new Error("Wallet currencies must match");
    }

    // 4. Debit sender.
    const debitResult = await client.query(
      `UPDATE wallets
       SET balance = balance - $1
       WHERE id = $2
       AND balance >= $1`,
      [amount, senderWalletId]
    );

    if (debitResult.rowCount !== 1) {
      throw new Error("Insufficient funds or debit failed");
    }

    // 5. Credit receiver.
    const creditResult = await client.query(
      `UPDATE wallets
       SET balance = balance + $1
       WHERE id = $2`,
      [amount, receiverWalletId]
    );

    if (creditResult.rowCount !== 1) {
      throw new Error("Receiver credit failed");
    }

    // 6. Create transaction record.
    const reference = randomUUID();

    const transactionResult = await client.query(
      `INSERT INTO transactions (
        reference,
        sender_wallet_id,
        receiver_wallet_id,
        amount,
        currency,
        status,
        description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        reference,
        senderWalletId,
        receiverWalletId,
        amount,
        sender.currency,
        "successful",
        "Wallet transfer",
      ]
    );

    const transactionId = transactionResult.rows[0].id;

    // 7. Create debit ledger entry.
    await client.query(
      `INSERT INTO ledger_entries (
        transaction_id,
        wallet_id,
        entry_type,
        amount,
        currency
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        transactionId,
        senderWalletId,
        "debit",
        amount,
        sender.currency,
      ]
    );

    // 8. Create credit ledger entry.
    await client.query(
      `INSERT INTO ledger_entries (
        transaction_id,
        wallet_id,
        entry_type,
        amount,
        currency
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        transactionId,
        receiverWalletId,
        "credit",
        amount,
        sender.currency,
      ]
    );

    // 9. Record event in the transactional outbox.
    const eventPayload = {
      transactionId,
      reference,
      senderWalletId,
      receiverWalletId,
      amount,
      currency: sender.currency,
    };

    await client.query(
      `INSERT INTO outbox_events (
        event_type,
        payload
      )
      VALUES ($1, $2::jsonb)`,
      [
        "transfer.completed",
        JSON.stringify(eventPayload),
      ]
    );

    // 10. Commit only when this function owns the transaction.
    if (ownsClient) {
      await client.query("COMMIT");
    }

    return {
      success: true,
      reference,
      transactionId,
      amount,
      currency: sender.currency,
      message: "Transfer completed successfully",
    };
  } catch (error) {
    if (ownsClient) {
      await client.query("ROLLBACK").catch(() => {});
    }

    throw error;
  } finally {
    if (ownsClient) {
      client.release();
    }
  }
}

module.exports = { transferMoney };
