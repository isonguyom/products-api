const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const failedJobsQueue = new Queue("failedJobsQueue", {
  connection: redisConnection,
});

module.exports = failedJobsQueue;