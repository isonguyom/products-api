/* eslint-disable no-console */
const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");
const { WebhookEvent } = require("../models");
const sequelize = require("../config/database");

const webhookWorker = new Worker(
  "webhookQueue",
  async (job) => {
    const { eventId, provider } = job.data;

    console.log(`Processing webhook event: ${eventId}`);

    await sequelize.transaction(async (transaction) => {
      const webhookEvent = await WebhookEvent.findOne({
        where: {
          provider,
          event_id: eventId,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!webhookEvent) {
        throw new Error(`Webhook event not found: ${eventId}`);
      }

      if (webhookEvent.status === "processed") {
        console.log(`Webhook event already processed: ${eventId}`);
        return;
      }

      // Simulate payment processing.
      console.log("Payment event data:", webhookEvent.payload);

      await webhookEvent.update(
        {
          status: "processed",
          processed_at: new Date(),
        },
        { transaction },
      );

      console.log(`Webhook event processed: ${eventId}`);
    });
  },
  {
    connection: redisConnection,
    concurrency: 3,
  },
);

webhookWorker.on("ready", () => {
  console.log("Webhook worker is ready");
});

webhookWorker.on("completed", (job) => {
  console.log(`Webhook job ${job.id} completed successfully`);
});

webhookWorker.on("failed", async (job, error) => {
  console.error(`Webhook job ${job?.id} failed:`, error.message);

  if (!job || job.attemptsMade < job.opts.attempts) {
    return;
  }

  const { eventId, provider } = job.data;

  try {
    await WebhookEvent.update(
      { status: "failed" },
      {
        where: {
          provider,
          event_id: eventId,
          status: "pending",
        },
      },
    );

    console.error(`Webhook event permanently failed: ${eventId}`);
  } catch (updateError) {
    console.error(
      `Unable to update failed webhook event ${eventId}:`,
      updateError.message,
    );
  }
});

module.exports = webhookWorker;
