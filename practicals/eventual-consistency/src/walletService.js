class WalletService {
  constructor(eventBus) {
    this.balances = {};

    eventBus.subscribe("PAYMENT_COMPLETED", (payment) => {
      this.updateBalance(payment);
    });
  }

  updateBalance(payment) {
    const { customerId, amount } = payment;

    if (!this.balances[customerId]) {
      this.balances[customerId] = 0;
    }

    this.balances[customerId] += amount;

    console.log(
      `Wallet updated: ${customerId} = ${this.balances[customerId]}`
    );
  }

  getBalance(customerId) {
    return this.balances[customerId] || 0;
  }
}

module.exports = WalletService;