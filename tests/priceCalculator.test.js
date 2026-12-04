const test = require("node:test");
const assert = require("node:assert/strict");

const { priceCalculator } = require("../utils/priceCalculator");

test("should return the correct total price", () => {
  const unitPrice = 100;
  const quantity = 3;
  const expectedTotalPrice = 300;

  const actualTotalPrice = priceCalculator(unitPrice, quantity);

  assert.strictEqual(actualTotalPrice, expectedTotalPrice);
});

test("should return 0 when unit price is 0", () => {    
  const unitPrice = 0;
  const quantity = 3;
  const expectedTotalPrice = 0;

  const actualTotalPrice = priceCalculator(unitPrice, quantity);

  assert.strictEqual(actualTotalPrice, expectedTotalPrice);
});

test("should return 0 when quantity is 0", () => {
  const unitPrice = 100;
  const quantity = 0;
  const expectedTotalPrice = 0;

  const actualTotalPrice = priceCalculator(unitPrice, quantity);

  assert.strictEqual(actualTotalPrice, expectedTotalPrice);
});

test("should throw an error when either input is negative", () => {
  const unitPrice = -10;
  const quantity = 5;

  assert.throws(() => {
    priceCalculator(unitPrice, quantity);
  }, /Invalid input/);
});