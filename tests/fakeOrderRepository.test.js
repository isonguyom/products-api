const test = require("node:test");
const assert = require("node:assert/strict");

function createFakeOrderRepository() {
  const orders = [];

  return {
    create(order) {
      const newOrder = {
        id: orders.length + 1,
        ...order,
      };

      orders.push(newOrder);

      return newOrder;
    },

    findAll() {
      return orders;
    },
  };
}

test("should create and retrieve orders using a fake repository", () => {
  const repository = createFakeOrderRepository();

  repository.create({
    customer: "Martin",
    total: 5000,
  });

  const orders = repository.findAll();

  assert.strictEqual(orders.length, 1);
  assert.strictEqual(orders[0].customer, "Martin");
  assert.strictEqual(orders[0].total, 5000);
});