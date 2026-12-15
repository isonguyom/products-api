const test = require("node:test");
const assert = require("node:assert/strict");

const percentageDiscount = require("../strategies/percentageDiscount");
const fixedDiscount = require("../strategies/fixedDiscount");
const tieredDiscount = require("../strategies/tieredDiscount");

// Percentage strategy
test("percentage strategy should calculate a 20% discount", () => {
  assert.strictEqual(percentageDiscount.calculate(1000, 20), 800);
});

// Fixed strategy
test("fixed strategy should subtract a fixed discount", () => {
  assert.strictEqual(fixedDiscount.calculate(1000, 200), 800);
});

// Tiered strategy
test("tiered strategy should apply 5% below 5000", () => {
  assert.strictEqual(tieredDiscount.calculate(4000), 3800);
});

test("tiered strategy should apply 10% from 5000", () => {
  assert.strictEqual(tieredDiscount.calculate(5000), 4500);
});

test("tiered strategy should apply 15% from 10000", () => {
  assert.strictEqual(tieredDiscount.calculate(10000), 8500);
});

// Invalid inputs
test("fixed strategy should reject a discount greater than the price", () => {
  assert.throws(
    () => fixedDiscount.calculate(1000, 1200),
    /Discount cannot exceed original price/,
  );
});

test("percentage strategy should reject a percentage above 100", () => {
  assert.throws(
    () => percentageDiscount.calculate(1000, 120),
    /Invalid input/,
  );
});

const { calculateDiscount } = require("../services/discountService");

test("discount service should select percentage strategy", () => {
  assert.strictEqual(calculateDiscount("percentage", 1000, 20), 800);
});

test("discount service should select fixed strategy", () => {
  assert.strictEqual(calculateDiscount("fixed", 1000, 200), 800);
});

test("discount service should select tiered strategy", () => {
  assert.strictEqual(calculateDiscount("tiered", 10000), 8500);
});

test("discount service should reject an unknown strategy", () => {
  assert.throws(
    () => calculateDiscount("unknown", 1000, 20),
    /Invalid discount strategy/,
  );
});