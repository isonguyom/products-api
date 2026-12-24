const test = require("node:test");
const assert = require("node:assert/strict");

const EventBus = require("../src/eventBus");
const PaymentService = require("../src/paymentService");
const WalletService = require("../src/walletService");
const TransactionHistoryService = require("../src/transactionHistoryService");

test("should eventually synchronize wallet and transaction history", async () => {
  const eventBus = new EventBus();

  const paymentService = new PaymentService(eventBus);
  const walletService = new WalletService(eventBus);
  const historyService = new TransactionHistoryService(eventBus);

  paymentService.completePayment({
    id: "payment-001",
    customerId: "customer-101",
    amount: 50000,
  });

  // Updates should not have arrived immediately.
  assert.equal(walletService.getBalance("customer-101"), 0);
  assert.equal(historyService.getTransactions().length, 0);

  // Wait for asynchronous event delivery.
  await new Promise((resolve) => setTimeout(resolve, 1200));

  assert.equal(walletService.getBalance("customer-101"), 50000);
  assert.equal(historyService.getTransactions().length, 1);
});