
const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const webhookQueue = new Queue("webhookQueue", {
  connection: redisConnection,
});

module.exports = webhookQueue;
