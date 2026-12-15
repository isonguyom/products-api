function calculate(originalPrice) {
  if (originalPrice < 0) {
    throw new Error("Invalid input");
  }

  let discountPercentage;

  if (originalPrice >= 10000) {
    discountPercentage = 15;
  } else if (originalPrice >= 5000) {
    discountPercentage = 10;
  } else {
    discountPercentage = 5;
  }

  const discountAmount = originalPrice * (discountPercentage / 100);

  return originalPrice - discountAmount;
}

module.exports = {
  calculate,
};