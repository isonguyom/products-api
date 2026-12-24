const test = require("node:test");
const assert = require("node:assert/strict");

const MessageQueue = require("../src/messageQueue");

test("should publish a message to the queue", () => {
  const queue = new MessageQueue();

  queue.publish({ id: 1 });

  assert.equal(queue.messages.length, 1);
});

test("should consume and remove a message", () => {
  const queue = new MessageQueue();

  queue.publish({ id: 1 });

  const message = queue.consume();

  assert.deepEqual(message, { id: 1 });
  assert.equal(queue.messages.length, 0);
});

test("should consume messages in FIFO order", () => {
  const queue = new MessageQueue();

  queue.publish({ id: 1 });
  queue.publish({ id: 2 });
  queue.publish({ id: 3 });

  assert.deepEqual(queue.consume(), { id: 1 });
  assert.deepEqual(queue.consume(), { id: 2 });
  assert.deepEqual(queue.consume(), { id: 3 });
});

test("should return undefined when the queue is empty", () => {
  const queue = new MessageQueue();

  const message = queue.consume();

  assert.equal(message, undefined);
});