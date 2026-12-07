const sequelize = require("../config/database");
const {
  Order,
  Customer,
  OrderItem,
  IdempotencyKey,
  OutboxEvent,
} = require("../models");
const AppError = require("../utils/AppError");

async function getOrderById(orderId, userId, userRole) {
  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: Customer,
        as: "customer",
        attributes: ["id", "user_id"],
      },
    ],
  });

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (!order.customer) {
    throw new AppError("Order customer not found", 404);
  }

  if (userRole !== "admin" && order.customer.user_id !== userId) {
    throw new AppError("You do not have permission to access this order", 403);
  }

  return order;
}

async function createOrder(customerId, items, idempotencyKey) {
  const transaction = await sequelize.transaction();

  try {
    const existingKey = await IdempotencyKey.findOne({
      where: {
        customer_id: customerId,
        key: idempotencyKey,
      },
      transaction,
    });

    if (existingKey?.order_id) {
      const existingOrder = await Order.findByPk(existingKey.order_id, {
        transaction,
      });

      await transaction.commit();
      return existingOrder;
    }

    const order = await Order.create(
      { customer_id: customerId },
      { transaction },
    );

    const orderItems = items.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    await OrderItem.bulkCreate(orderItems, { transaction });

    await OutboxEvent.create(
      {
        event_type: "order.created",
        payload: {
          orderId: order.id,
        },
      },
      { transaction },
    );

    await IdempotencyKey.create(
      {
        customer_id: customerId,
        key: idempotencyKey,
        order_id: order.id,
      },
      { transaction },
    );

    await transaction.commit();
    return order;
  } catch (error) {
    await transaction.rollback();

    // Handle simultaneous requests using the same key.
    if (
      error.name === "SequelizeUniqueConstraintError" ||
      error.parent?.code === "23505"
    ) {
      const existingKey = await IdempotencyKey.findOne({
        where: {
          customer_id: customerId,
          key: idempotencyKey,
        },
      });

      if (existingKey?.order_id) {
        return Order.findByPk(existingKey.order_id);
      }
    }

    throw error;
  }
}

module.exports = {
  getOrderById,
  createOrder,
};
