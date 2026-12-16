const orderService = require("../services/orderService");
const customerService = require("../services/customerService");

const AppError = require("../utils/AppError");

async function getOrder(req, res, next) {
  try {
    const orderId = req.params.orderId;
    const userId = req.user.sub;
    const userRole = req.user.role;

    const order = await orderService.getOrderById(orderId, userId, userRole);

    return res.status(200).json({ data: order });
  } catch (error) {
    next(error);
  }
}

async function createOrder(req, res, next) {
  try {
    const userId = req.user.sub;
    const { items } = req.body;

    const customer = await customerService.getCustomerByUserId(userId);

    if (!customer) {
      throw new AppError("Customer profile not found", 404);
    }

    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
      throw new AppError("Idempotency-Key header is required", 400);
    }

    const order = await orderService.createOrder(
      customer.id,
      items,
      idempotencyKey,
    );

    return res.status(201).json({
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOrder,
  createOrder,
};
