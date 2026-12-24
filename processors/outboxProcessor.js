const { OutboxEvent, Order, Customer } = require("../models");
const orderQueue = require("../queues/orderQueue");
const logger = require("../utils/logger");
const webhookQueue = require("../queues/webhookQueue");

const notificationService = require("../services/notificationService");

async function processOutboxEvents() {
  const pendingEvents = await OutboxEvent.findAll({
    where: {
      status: "pending",
    },
    order: [["created_at", "ASC"]],
    limit: 10,
  });

  if (pendingEvents.length > 0) {
    logger.info(
      { count: pendingEvents.length },
      "Pending outbox events retrieved",
    );
  }

  for (const event of pendingEvents) {
    try {
      if (event.event_type === "order.created") {
        const { orderId } = event.payload;

        const order = await Order.findByPk(orderId, {
          include: [
            {
              model: Customer,
              as: "customer",
              attributes: ["id", "user_id"],
            },
          ],
        });

        if (!order || !order.customer) {
          throw new Error(`Order or customer not found for order ${orderId}`);
        }

        const userId = order.customer.user_id;

        await notificationService.createNotification({
          userId,
          type: "order.created",
          title: "Order Created",
          message: "Your order has been created successfully.",
          data: {
            orderId: order.id,
          },
          dedupeKey: `order-created:${order.id}`,
        });

        await orderQueue.add(
          "sendOrderConfirmation",
          { orderId },
          {
            jobId: `order-confirmation-${orderId}`,
            attempts: 3,
            backoff: { type: "exponential", delay: 1000 },
          },
        );

        await orderQueue.add(
          "generateOrderInvoice",
          { orderId },
          {
            jobId: `order-invoice-${orderId}`,
            attempts: 3,
            backoff: { type: "exponential", delay: 1000 },
          },
        );

        await orderQueue.add(
          "sendOrderFollowUp",
          { orderId },
          {
            jobId: `order-follow-up-${orderId}`,
            delay: 5 * 60 * 1000,
          },
        );

        await event.update({
          status: "processed",
          processed_at: new Date(),
        });

        logger.info(
          { eventId: event.id, orderId },
          "Outbox event processed successfully",
        );
      } else if (event.event_type === "payment.webhook.received") {
        const { provider, eventId } = event.payload;

        await webhookQueue.add(
          "processPaymentWebhook",
          {
            provider,
            eventId,
          },
          {
            jobId: `webhook-${provider}-${eventId}`,
            attempts: 3,
            backoff: {
              type: "exponential",
              delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: false,
          },
        );

        await event.update({
          status: "processed",
          processed_at: new Date(),
        });

        logger.info(
          { eventId: event.id, provider, webhookEventId: eventId },
          "Webhook outbox event processed successfully",
        );
      } else {
        logger.warn(
          { eventId: event.id, eventType: event.event_type },
          "Unsupported outbox event type",
        );
      }
    } catch (error) {
      logger.error(
        { err: error, eventId: event.id },
        "Failed to publish outbox event",
      );
    }
  }
}

module.exports = processOutboxEvents;
