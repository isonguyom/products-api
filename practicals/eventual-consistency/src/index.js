const EventBus = require("./eventBus");
const PaymentService = require("./paymentService");
const WalletService = require("./walletService");
const TransactionHistoryService = require("./transactionHistoryService");

const eventBus = new EventBus();

// Initialize services
const paymentService = new PaymentService(eventBus);
const walletService = new WalletService(eventBus);
const historyService = new TransactionHistoryService(eventBus);

// Complete a payment
paymentService.completePayment({
  id: "payment-001",
  customerId: "customer-101",
  amount: 50000,
});

// Check service states immediately
console.log("\nImmediately after payment:");

console.log(
  "Wallet balance:",
  walletService.getBalance("customer-101")
);

console.log(
  "Transaction count:",
  historyService.getTransactions().length
);

// Check again after event delivery
setTimeout(() => {
  console.log("\nAfter synchronization:");

  console.log(
    "Wallet balance:",
    walletService.getBalance("customer-101")
  );

  console.log(
    "Transaction count:",
    historyService.getTransactions().length
  );
}, 1500);