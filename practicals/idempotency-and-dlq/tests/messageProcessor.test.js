const test = require("node:test");
const assert = require("node:assert/strict");

const MessageProcessor = require("../src/messageProcessor");
const DeadLetterQueue = require("../src/deadLetterQueue");

test("should process a new message", () => {
  const processor = new MessageProcessor();

  const result = processor.process({
    id: "message-001",
    event: "ORDER_CREATED",
  });

  assert.equal(result, true);
});

test("should reject duplicate messages", () => {
  const processor = new MessageProcessor();

  const message = {
    id: "message-001",
    event: "ORDER_CREATED",
  };

  processor.process(message);

  const result = processor.process(message);

  assert.equal(result, false);
});

test("should store failed messages in the DLQ", () => {
  const dlq = new DeadLetterQueue();

  const message = {
    id: "message-002",
    event: "PAYMENT_RECEIVED",
  };

  dlq.add(message, new Error("Processing failed"));

  assert.equal(dlq.getAll().length, 1);
  assert.equal(dlq.getAll()[0].message.id, "message-002");
  assert.equal(dlq.getAll()[0].error, "Processing failed");
});

test("should return an empty array when the DLQ is empty", () => {
  const dlq = new DeadLetterQueue();

  assert.deepEqual(dlq.getAll(), []);
});