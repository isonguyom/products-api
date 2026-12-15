function calculate(originalPrice, discountAmount) {
  if (originalPrice < 0 || discountAmount < 0) {
    throw new Error("Invalid input");
  }

  if (discountAmount > originalPrice) {
    throw new Error("Discount cannot exceed original price");
  }

  return originalPrice - discountAmount;
}

module.exports = {
  calculate,
};