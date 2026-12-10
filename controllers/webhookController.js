const { UniqueConstraintError } = require("sequelize");
const sequelize = require("../config/database");
const { WebhookEvent, OutboxEvent } = require("../models");

async function receivePaymentWebhook(req, res, next) {
  try {
    await sequelize.transaction(async (transaction) => {
      await WebhookEvent.create(
        {
          provider: "demo",
          event_id: req.body.id,
          event_type: req.body.type,
          payload: req.body,
          status: "pending",
        },
        { transaction },
      );

      await OutboxEvent.create(
        {
          event_type: "payment.webhook.received",
          payload: {
            provider: "demo",
            eventId: req.body.id,
          },
          status: "pending",
        },
        { transaction },
      );
    });

    return res.status(200).json({
      status: "success",
      message: "Payment webhook received and accepted for processing.",
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(200).json({
        status: "success",
        message: "Webhook event already received.",
        duplicate: true,
      });
    }

    next(error);
  }
}

module.exports = {
  receivePaymentWebhook,
};
