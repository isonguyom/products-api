const redisConnection = require("../config/redis");

const CHANNEL = "realtime-events";

async function publishEvent(event) {
  const message = JSON.stringify(event);
  return redisConnection.publish(CHANNEL, message);
}

async function subscribeToEvents(onEvent) {
  const subscriber = redisConnection.duplicate();

  await subscriber.subscribe(CHANNEL);

  subscriber.on("message", (channel, message) => {
    if (channel !== CHANNEL) return;

    try {
      const event = JSON.parse(message);
      onEvent(event);
    } catch (error) {
      console.error("Failed to process Redis event:", error);
    }
  });

  return subscriber;
}

module.exports = {
  publishEvent,
  subscribeToEvents,
};
