/* eslint-disable no-console */
const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");
const failedJobsQueue = require("../queues/failedJobsQueue");

async function sendOrderConfirmation(orderId) {
  console.log(`Sending email for order: ${orderId}`);

  await new Promise((resolve) => setTimeout(resolve, 3000));

  console.log(`Order confirmation sent for order: ${orderId}`);
}

async function generateOrderInvoice(orderId) {
  console.log(`Generating invoice for order: ${orderId}`);

  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log(`Invoice generated successfully for order: ${orderId}`);
}

async function sendOrderFollowUp(orderId) {
  console.log(`Sending follow-up notification for order: ${orderId}`);

  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log(`Follow-up notification sent for order: ${orderId}`);
}

const orderWorker = new Worker(
  "orderQueue",
  async (job) => {
    console.log(`Processing job: ${job.id}`);
    console.log("Job data:", job.data);

    if (job.name === "sendOrderConfirmation") {
      await sendOrderConfirmation(job.data.orderId);
    } else if (job.name === "generateOrderInvoice") {
      await generateOrderInvoice(job.data.orderId);
    } else if (job.name === "sendOrderFollowUp") {
      await sendOrderFollowUp(job.data.orderId);
    }
  },
  {
    connection: redisConnection,
    concurrency: 3,
  },
);

orderWorker.on("ready", () => {
  console.log("Order worker is ready");
});

orderWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

orderWorker.on("failed", async (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);

  if (job && job.attemptsMade >= job.opts.attempts) {
    try {
      await failedJobsQueue.add(
        "permanentlyFailedJob",
        {
          originalJobId: job.id,
          originalJobName: job.name,
          originalJobData: job.data,
          failedReason: error.message,
          attemptsMade: job.attemptsMade,
          failedAt: new Date().toISOString(),
        },
        {
          jobId: `failed-${job.id}`,
        },
      );

      console.log(`Job ${job.id} moved to failedJobsQueue`);
    } catch (queueError) {
      console.error(`Failed to preserve job ${job.id}:`, queueError.message);
    }
  }
});

module.exports = orderWorker;
