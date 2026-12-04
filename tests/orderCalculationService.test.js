const test = require("node:test");
const assert = require("node:assert/strict");

const { calculateOrderTotal } = require("../services/orderCalculationService");

test("should return the correct total for multiple valid items", () => {
  const items = [
    { unitPrice: 2000, quantity: 3 },
    { unitPrice: 1500, quantity: 2 },
  ];
  const expectedTotal = 9000; // (2000 * 3) + (1500 * 2) = 6000 + 3000 = 9000

  const actualTotal = calculateOrderTotal(items);

  assert.strictEqual(actualTotal, expectedTotal);
});

test("should return 0 for an empty items array", () => {
  const items = [];
  const expectedTotal = 0;
  const actualTotal = calculateOrderTotal(items);

  assert.strictEqual(actualTotal, expectedTotal);
});

test("should throw an error when a product price is negative", () => {
  const items = [
    { unitPrice: 2000, quantity: 3 },
    { unitPrice: -1500, quantity: 2 },
  ];

  assert.throws(() => {
    calculateOrderTotal(items);
  }, /Invalid input/);
});

test("should throw an error when a product quantity is negative", () => {
  const items = [
    { unitPrice: 2000, quantity: 3 },
    { unitPrice: 1500, quantity: -2 },
  ];
  
  assert.throws(() => {
    calculateOrderTotal(items);
  }, /Invalid input/);
});

test("should throw an error when a product quantity is 0", () => {
  const items = [
    { unitPrice: 2000, quantity: 3 },
    { unitPrice: 1500, quantity: 0 },
  ];

  assert.throws(() => {
    calculateOrderTotal(items);
  }, /Invalid input/);
});

test("should throw an error when items is not an array", () => {
  assert.throws(() => {
    calculateOrderTotal(null);
  }, /Invalid input/);
});