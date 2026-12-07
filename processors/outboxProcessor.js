const { OutboxEvent } = require("../models");
const orderQueue = require("../queues/orderQueue");
const logger = require("../utils/logger");

async function processOutboxEvents() {
  const pendingEvents = await OutboxEvent.findAll({
    where: {
      status: "pending",
    },
    order: [["created_at", "ASC"]],
    limit: 10,
  });

  logger.info(
    { count: pendingEvents.length },
    "Pending outbox events retrieved",
  );

  for (const event of pendingEvents) {
    try {
      const { orderId } = event.payload;

      if (event.event_type === "order.created") {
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
