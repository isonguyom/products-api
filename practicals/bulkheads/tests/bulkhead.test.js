const test = require("node:test");
const assert = require("node:assert/strict");

const Bulkhead = require("../src/bulkhead");

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test("should allow operations within concurrency limit", async () => {
  const bulkhead = new Bulkhead(2);

  const results = await Promise.all([
    bulkhead.execute(async () => "Operation 1"),
    bulkhead.execute(async () => "Operation 2"),
  ]);

  assert.deepEqual(results, [
    "Operation 1",
    "Operation 2",
  ]);

  assert.equal(bulkhead.activeCount, 0);
});

test("should reject operations exceeding concurrency limit", async () => {
  const bulkhead = new Bulkhead(2);

  const first = bulkhead.execute(async () => {
    await delay(100);
    return "Operation 1";
  });

  const second = bulkhead.execute(async () => {
    await delay(100);
    return "Operation 2";
  });

  await assert.rejects(
    bulkhead.execute(async () => "Operation 3"),
    /Bulkhead limit reached/
  );

  await Promise.all([first, second]);

  assert.equal(bulkhead.activeCount, 0);
});

test("should release capacity when an operation fails", async () => {
  const bulkhead = new Bulkhead(1);

  await assert.rejects(
    bulkhead.execute(async () => {
      throw new Error("Operation failed");
    }),
    /Operation failed/
  );

  assert.equal(bulkhead.activeCount, 0);

  const result = await bulkhead.execute(async () => "Recovered");

  assert.equal(result, "Recovered");
});