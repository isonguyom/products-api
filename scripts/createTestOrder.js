require("dotenv").config();

const sequelize = require("../config/database");
const { Customer, Product, Order, OrderItem } = require("../models");

async function createTestOrder() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established.");

    const result = await sequelize.transaction(async (transaction) => {
      // 1. Create a customer
      const customer = await Customer.create(
        {
          name: "Test Customer",
          email: `test${Date.now()}@example.com`,
        },
        { transaction },
      );

      // 2. Create a product
      const product = await Product.create(
        {
          name: "Test Product",
          price: "125.00",
          stock: 10,
        },
        { transaction },
      );

      // 3. Create an order belonging to the customer
      const order = await Order.create(
        {
          customer_id: customer.id,
          status: "pending",
        },
        { transaction },
      );

      // 4. Add the product to the order
      const orderItem = await OrderItem.create(
        {
          order_id: order.id,
          product_id: product.id,
          quantity: 2,
          unit_price: product.price,
        },
        { transaction },
      );

      return { customer, product, order, orderItem };
    });

    console.log("\nTest records created successfully:");
    console.log("Customer ID:", result.customer.id);
    console.log("Product ID:", result.product.id);
    console.log("Order ID:", result.order.id);
    console.log("Order Item ID:", result.orderItem.id);
  } catch (error) {
    console.error("Unable to create test records:", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

createTestOrder();