const OrderService = require("./orderService");
const PaymentService = require("./paymentService");
const InventoryService = require("./inventoryService");
const SagaCoordinator = require("./sagaCoordinator");

const orderService = new OrderService();
const paymentService = new PaymentService();
const inventoryService = new InventoryService();

const saga = new SagaCoordinator(
  orderService,
  paymentService,
  inventoryService
);

// Scenario 1: Successful order
console.log("\n--- Successful Transaction ---");

const successfulOrder = {
  id: "order-001",
  customerId: "customer-101",
  product: "laptop",
  quantity: 2,
  amount: 1000000,
};

console.log(saga.execute(successfulOrder));

console.log("Order:", orderService.getOrder("order-001"));
console.log("Payment:", paymentService.getPayment("order-001"));
console.log("Remaining stock:", inventoryService.getStock("laptop"));

// Scenario 2: Failed inventory reservation
console.log("\n--- Failed Transaction ---");

const failedOrder = {
  id: "order-002",
  customerId: "customer-102",
  product: "laptop",
  quantity: 50,
  amount: 25000000,
};

console.log(saga.execute(failedOrder));

console.log("Order:", orderService.getOrder("order-002"));
console.log("Payment:", paymentService.getPayment("order-002"));
console.log("Remaining stock:", inventoryService.getStock("laptop"));