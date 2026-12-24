const test = require("node:test");
const assert = require("node:assert/strict");

const CircuitBreaker = require("../src/circuitBreaker");

test("should open circuit after reaching failure threshold", () => {
  const breaker = new CircuitBreaker(3, 5000);

  const failingOperation = () => {
    throw new Error("Service unavailable");
  };

  for (let i = 0; i < 3; i++) {
    assert.throws(
      () => breaker.execute(failingOperation),
      /Service unavailable/
    );
  }

  assert.equal(breaker.state, "OPEN");
});

test("should block requests while circuit is open", () => {
  const breaker = new CircuitBreaker(1, 5000);

  const failingOperation = () => {
    throw new Error("Service unavailable");
  };

  assert.throws(
    () => breaker.execute(failingOperation),
    /Service unavailable/
  );

  let operationCalled = false;

  assert.throws(
    () => breaker.execute(() => {
      operationCalled = true;
    }),
    /Circuit breaker is OPEN/
  );

  assert.equal(operationCalled, false);
});

test("should close circuit after successful recovery", () => {
  const breaker = new CircuitBreaker(1, 0);

  assert.throws(
    () => breaker.execute(() => {
      throw new Error("Service unavailable");
    }),
    /Service unavailable/
  );

  assert.equal(breaker.state, "OPEN");

  const result = breaker.execute(() => "Service recovered");

  assert.equal(result, "Service recovered");
  assert.equal(breaker.state, "CLOSED");
});

test("should reopen circuit when recovery attempt fails", () => {
  const breaker = new CircuitBreaker(1, 0);

  assert.throws(
    () => breaker.execute(() => {
      throw new Error("Service unavailable");
    }),
    /Service unavailable/
  );

  assert.throws(
    () => breaker.execute(() => {
      throw new Error("Still unavailable");
    }),
    /Still unavailable/
  );

  assert.equal(breaker.state, "OPEN");
});