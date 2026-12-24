class TransactionHistoryService {
  constructor(eventBus) {
    this.transactions = [];

    eventBus.subscribe("PAYMENT_COMPLETED", (payment) => {
      this.recordTransaction(payment);
    });
  }

  recordTransaction(payment) {
    this.transactions.push({
      ...payment,
      recordedAt: new Date().toISOString(),
    });

    console.log("Transaction recorded:", payment.id);
  }

  getTransactions() {
    return this.transactions;
  }
}

module.exports = TransactionHistoryService;