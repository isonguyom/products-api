const test = require("node:test");
const assert = require("node:assert/strict");

const OrderService = require("../src/orderService");
const PaymentService = require("../src/paymentService");
const InventoryService = require("../src/inventoryService");
const SagaCoordinator = require("../src/sagaCoordinator");

function createSaga() {
  const orderService = new OrderService();
  const paymentService = new PaymentService();
  const inventoryService = new InventoryService();

  const saga = new SagaCoordinator(
    orderService,
    paymentService,
    inventoryService
  );

  return {
    saga,
    orderService,
    paymentService,
    inventoryService,
  };
}

test("should confirm order when payment and inventory succeed", () => {
  const {
    saga,
    orderService,
    paymentService,
    inventoryService,
  } = createSaga();

  const result = saga.execute({
    id: "order-001",
    customerId: "customer-101",
    product: "laptop",
    quantity: 2,
    amount: 1000000,
  });

  assert.equal(result.success, true);
  assert.equal(
    orderService.getOrder("order-001").status,
    "CONFIRMED"
  );
  assert.equal(
    paymentService.getPayment("order-001").status,
    "COMPLETED"
  );
  assert.equal(inventoryService.getStock("laptop"), 8);
});

test("should refund payment and cancel order when stock reservation fails", () => {
  const {
    saga,
    orderService,
    paymentService,
    inventoryService,
  } = createSaga();

  const result = saga.execute({
    id: "order-002",
    customerId: "customer-102",
    product: "laptop",
    quantity: 50,
    amount: 25000000,
  });

  assert.equal(result.success, false);
  assert.equal(
    orderService.getOrder("order-002").status,
    "CANCELLED"
  );
  assert.equal(
    paymentService.getPayment("order-002").status,
    "REFUNDED"
  );
  assert.equal(inventoryService.getStock("laptop"), 10);
});