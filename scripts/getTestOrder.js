require("dotenv").config();

const { Order, Customer, OrderItem, Product } = require("../models");
const sequelize = require("../config/database");

async function getTestOrder() {
  try {
    await sequelize.authenticate();

    const order = await Order.findOne({
      include: [
        {
          model: Customer,
          as: "customer",
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
            },
          ],
        },
      ],
    });

    if (!order) {
      console.log("No order found.");
      return;
    }

    console.log(JSON.stringify(order, null, 2));
  } catch (error) {
    console.error("Error retrieving order:", error);
  } finally {
    await sequelize.close();
  }
}

getTestOrder();