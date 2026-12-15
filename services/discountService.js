const percentageDiscount = require("../strategies/percentageDiscount");
const fixedDiscount = require("../strategies/fixedDiscount");
const tieredDiscount = require("../strategies/tieredDiscount");

const strategies = {
  percentage: percentageDiscount,
  fixed: fixedDiscount,
  tiered: tieredDiscount,
};

function calculateDiscount(type, originalPrice, discountValue) {
  const strategy = strategies[type];

  if (!strategy) {
    throw new Error("Invalid discount strategy");
  }

  return strategy.calculate(originalPrice, discountValue);
}

module.exports = {
  calculateDiscount,
};