const { OutboxEvent } = require("../models");
const orderQueue = require("../queues/orderQueue");
const logger = require("../utils/logger");
const webhookQueue = require("../queues/webhookQueue");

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

      if (event.event_type === "order.created") {
        const { orderId } = event.payload;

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
