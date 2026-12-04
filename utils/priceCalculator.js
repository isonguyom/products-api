function priceCalculator(unitPrice, quantity) {
  if (unitPrice < 0 || quantity < 0) {
    throw new Error("Invalid input");
  }
  return unitPrice * quantity;
}

module.exports = { priceCalculator };
