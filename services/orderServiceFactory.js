
const AppError = require("../utils/AppError");

function createOrderService({ sequelize, models, productService }) {
  const {
    Order,
    Customer,
    OrderItem,
    IdempotencyKey,
    OutboxEvent,
  } = models;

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
      throw new AppError(
        "You do not have permission to access this order",
        403,
      );
    }

    return order;
  }

  async function createOrder(customerId, items, idempotencyKey) {
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(
        (item) =>
          !item ||
          typeof item.product_id !== "string" ||
          !item.product_id.trim() ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0,
      )
    ) {
      throw new AppError("Invalid order items", 400);
    }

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

      const productIds = items.map((item) => item.product_id);
      const products = await productService.getProductsForOrder(productIds);

      const order = await Order.create(
        { customer_id: customerId },
        { transaction },
      );

      const productById = {};

      for (const product of products) {
        productById[product.id] = product;
      }

      const orderItems = items.map((item) => {
        const product = productById[item.product_id];

        return {
          order_id: order.id,
          product_id: product.id,
          quantity: item.quantity,
          unit_price: product.price,
        };
      });

      await OrderItem.bulkCreate(orderItems, { transaction });

      await OutboxEvent.create(
        {
          event_type: "order.created",
          payload: { orderId: order.id },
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

  return {
    getOrderById,
    createOrder,
  };
}

module.exports = createOrderService;
