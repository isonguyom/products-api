const orderService = require("../services/orderService");
const customerService = require("../services/customerService");

const AppError = require("../utils/AppError");

const orderQueue = require("../queues/orderQueue");

async function testBackgroundJob(req, res, next) {
  try {
    const job = await orderQueue.add("sendOrderConfirmation", {
      orderId: "test-order-001",
    });

    return res.status(202).json({
      message: "Background job queued successfully",
      jobId: job.id,
    });
  } catch (error) {
    next(error);
  }
}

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

    await orderQueue.add(
      "sendOrderConfirmation",
      {
        orderId: order.id,
      },
      {
        jobId: `order-confirmation-${order.id}`,
      },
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
  testBackgroundJob,
};
