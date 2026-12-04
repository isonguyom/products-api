const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const orderQueue = new Queue("orderQueue", {
  connection: redisConnection,
});

module.exports = orderQueue;