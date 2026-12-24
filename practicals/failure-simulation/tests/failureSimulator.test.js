const test = require("node:test");
const assert = require("node:assert/strict");

const FailureSimulator = require("../src/failureSimulator");

test("should execute an operation normally", async () => {
  const simulator = new FailureSimulator();

  const result = await simulator.execute(
    "product-service",
    async () => "Product loaded"
  );

  assert.equal(result, "Product loaded");
});

test("should simulate a service crash", async () => {
  const simulator = new FailureSimulator();

  simulator.setFailure("product-service", "crash");

  await assert.rejects(
    simulator.execute(
      "product-service",
      async () => "Product loaded"
    ),
    /product-service is unavailable/
  );
});

test("should simulate a timeout", async () => {
  const simulator = new FailureSimulator();

  simulator.setFailure("product-service", "timeout");

  await assert.rejects(
    simulator.execute(
      "product-service",
      async () => "Product loaded"
    ),
    /product-service request timed out/
  );
});

test("should simulate a slow response", async () => {
  const simulator = new FailureSimulator();

  simulator.setFailure("product-service", "slow");

  const start = Date.now();

  const result = await simulator.execute(
    "product-service",
    async () => "Product loaded"
  );

  const duration = Date.now() - start;

  assert.equal(result, "Product loaded");
  assert.ok(duration >= 1900);
});

test("should recover after clearing a failure", async () => {
  const simulator = new FailureSimulator();

  simulator.setFailure("product-service", "crash");

  simulator.clearFailure("product-service");

  const result = await simulator.execute(
    "product-service",
    async () => "Product loaded"
  );

  assert.equal(result, "Product loaded");
});