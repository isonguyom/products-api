require("dotenv").config();
process.env.NODE_ENV = "test";

const test = require("node:test");
const assert = require("node:assert/strict");

const sequelize = require("../config/database");
const {
  Customer,
  Product,
  Order,
  OrderItem,
  IdempotencyKey,
  OutboxEvent,
} = require("../models");
const AppError = require("../utils/AppError");

const createOrderService = require("../services/orderServiceFactory");
test.before(async () => {
  await sequelize.sync();
});

const orderService = createOrderService({
  sequelize,
  models: {
    Customer,
    Product,
    Order,
    OrderItem,
    IdempotencyKey,
    OutboxEvent,
  },
  productService: {
    getProductsForOrder: async (productIds) => {
      const products = await Product.findAll({
        where: { id: productIds },
        attributes: ["id", "name", "price"],
      });

      if (products.length !== productIds.length) {
        throw new AppError("One or more products were not found", 404);
      }

      return products.map((product) => ({
        id: product.id,
        name: product.name,
        price: Number(product.price),
      }));
    },
  },
});

test("should use the database product price when creating an order", async () => {
  const customer = await Customer.create({
    name: "Test Customer",
    email: `order-test-${Date.now()}@example.com`,
  });

  let product;
  let order;

  try {
    product = await Product.create({
      name: "Test Laptop",
      price: 1500,
      stock: 10,
    });

    order = await orderService.createOrder(
      customer.id,
      [
        {
          product_id: product.id,
          quantity: 2,
          unit_price: 1,
        },
      ],
      `order-test-${Date.now()}`,
    );

    const savedOrderItems = await OrderItem.findAll({
      where: { order_id: order.id },
    });

    assert.strictEqual(savedOrderItems.length, 1);
    assert.strictEqual(savedOrderItems[0].product_id, product.id);
    assert.strictEqual(savedOrderItems[0].quantity, 2);

    // The client supplied 1, but the database price is 1500.
    assert.strictEqual(Number(savedOrderItems[0].unit_price), 1500);
  } finally {
    if (order) {
      await OrderItem.destroy({ where: { order_id: order.id } });
      await IdempotencyKey.destroy({
        where: { customer_id: customer.id },
      });
      await OutboxEvent.destroy({
        where: sequelize.where(sequelize.json("payload.orderId"), order.id),
      });
      await order.destroy();
    }

    if (product) await product.destroy();
    await customer.destroy();
  }
});

test("should not create duplicate orders with the same idempotency key", async () => {
  const customer = await Customer.create({
    name: "Idempotency Test",
    email: `idempotency-${Date.now()}@example.com`,
  });

  let product;
  let order;

  const idempotencyKey = `idempotency-${Date.now()}`;

  try {
    product = await Product.create({
      name: "Test Phone",
      price: 800,
      stock: 10,
    });

    const firstOrder = await orderService.createOrder(
      customer.id,
      [{ product_id: product.id, quantity: 2 }],
      idempotencyKey,
    );

    order = firstOrder;

    const secondOrder = await orderService.createOrder(
      customer.id,
      [{ product_id: product.id, quantity: 5 }],
      idempotencyKey,
    );

    assert.strictEqual(secondOrder.id, firstOrder.id);

    const savedOrderItems = await OrderItem.findAll({
      where: { order_id: firstOrder.id },
    });

    assert.strictEqual(savedOrderItems.length, 1);
    assert.strictEqual(savedOrderItems[0].quantity, 2);
  } finally {
    if (order) {
      await OrderItem.destroy({ where: { order_id: order.id } });
      await IdempotencyKey.destroy({
        where: { customer_id: customer.id },
      });
      await OutboxEvent.destroy({
        where: sequelize.where(sequelize.json("payload.orderId"), order.id),
      });
      await order.destroy();
    }

    if (product) await product.destroy();
    await customer.destroy();
  }
});

test("should reject invalid order items", async () => {
  const invalidCases = [
    [],
    [{ product_id: "", quantity: 1 }],
    [{ product_id: "invalid-id", quantity: 0 }],
    [{ product_id: "invalid-id", quantity: -1 }],
    [{ product_id: "invalid-id", quantity: 1.5 }],
    [{ product_id: 123, quantity: 1 }],
  ];

  for (const items of invalidCases) {
    await assert.rejects(
      orderService.createOrder(
        "test-customer",
        items,
        `invalid-${Date.now()}-${Math.random()}`,
      ),
      {
        message: "Invalid order items",
        statusCode: 400,
      },
    );
  }
});

test("should reject orders containing products that do not exist", async () => {
  const customer = await Customer.create({
    name: "Missing Product Test",
    email: `missing-product-${Date.now()}@example.com`,
  });

  try {
    await assert.rejects(
      orderService.createOrder(
        customer.id,
        [
          {
            product_id: "00000000-0000-4000-8000-000000000000",
            quantity: 1,
          },
        ],
        `missing-product-${Date.now()}`,
      ),
      {
        message: "One or more products were not found",
        statusCode: 404,
      },
    );

    const customerOrders = await Order.findAll({
      where: { customer_id: customer.id },
    });

    assert.strictEqual(customerOrders.length, 0);
  } finally {
    await customer.destroy();
  }
});

test.after(async () => {
  await sequelize.close();
});
