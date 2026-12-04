function discountCalculator(originalPrice, discountPercentage) {
    if (originalPrice < 0 || discountPercentage < 0 || discountPercentage > 100) {
        throw new Error("Invalid input");
    }

    const discountAmount = originalPrice * (discountPercentage / 100);
    return originalPrice - discountAmount;
}

module.exports = { discountCalculator };