const MessageProcessor = require("./messageProcessor");
const DeadLetterQueue = require("./deadLetterQueue");

const processor = new MessageProcessor();
const deadLetterQueue = new DeadLetterQueue();

function processWithRetry(message, maxRetries = 3) {
  let attempts = 0;

  while (attempts <= maxRetries) {
    attempts++;

    try {
      if (message.fail) {
        throw new Error("Simulated processing failure");
      }

      processor.process(message);
      return;
    } catch (error) {
      console.log(`Attempt ${attempts} failed: ${error.message}`);
    }
  }

  deadLetterQueue.add(
    message,
    new Error(`Failed after ${maxRetries + 1} attempts`)
  );
}

// Successful message
processWithRetry({
  id: "message-001",
  event: "ORDER_CREATED",
});

// Duplicate message
processWithRetry({
  id: "message-001",
  event: "ORDER_CREATED",
});

// Failed message
processWithRetry({
  id: "message-002",
  event: "PAYMENT_RECEIVED",
  fail: true,
});

console.log("\nDead Letter Queue:");
console.log(deadLetterQueue.getAll());