const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");

const orderWorker = new Worker(
  "orderQueue",
  async (job) => {
    console.log(`Processing job: ${job.id}`);
    console.log("Job data:", job.data);

    if (job.name === "sendOrderConfirmation") {
      console.log(
        `Sending confirmation for order: ${job.data.orderId}`,
      );
    }
  },
  {
    connection: redisConnection,
  },
);

orderWorker.on("ready", () => {
  console.log("Order worker is ready");
});

orderWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

orderWorker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

module.exports = orderWorker;