const test = require("node:test");
const assert = require("node:assert/strict");

const { discountCalculator } = require("../utils/discountCalculator");

test("should return the correct discounted price", () => {
  const originalPrice = 1000;
  const discountPercentage = 20;
  const expectedDiscountedPrice = 800;

  const actualDiscountedPrice = discountCalculator(
    originalPrice,
    discountPercentage,
  );

  assert.strictEqual(actualDiscountedPrice, expectedDiscountedPrice);
});

test("should return the original price when discount percentage is 0", () => {
  const originalPrice = 500;
  const discountPercentage = 0;
  const expectedDiscountedPrice = 500;

  const actualDiscountedPrice = discountCalculator(
    originalPrice,
    discountPercentage,
  );

  assert.strictEqual(actualDiscountedPrice, expectedDiscountedPrice);
});

test("should return 0 when discount percentage is 100", () => {
  const originalPrice = 500;
  const discountPercentage = 100;
  const expectedDiscountedPrice = 0;

  const actualDiscountedPrice = discountCalculator(
    originalPrice,
    discountPercentage,
  );

  assert.strictEqual(actualDiscountedPrice, expectedDiscountedPrice);
});

test("should throw an error when original price is negative", () => {
  const originalPrice = -100;
  const discountPercentage = 20;
  
  assert.throws(() => {
    discountCalculator(originalPrice, discountPercentage);
  }, /Invalid input/);
});

test("should throw an error when discount percentage is negative", () => {
  const originalPrice = 100;
  const discountPercentage = -20;

  assert.throws(() => {
    discountCalculator(originalPrice, discountPercentage);
  }, /Invalid input/);
});

test("should throw an error when discount percentage is greater than 100", () => {
  const originalPrice = 100;
  const discountPercentage = 120;

  assert.throws(() => {
    discountCalculator(originalPrice, discountPercentage);
  }, /Invalid input/);
});
