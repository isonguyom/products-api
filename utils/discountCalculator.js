const { calculateDiscount } = require("../services/discountService");

function discountCalculator(originalPrice, discountPercentage) {
  return calculateDiscount("percentage", originalPrice, discountPercentage);
}

module.exports = {
  discountCalculator,
};