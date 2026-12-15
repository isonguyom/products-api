class Product {
  constructor({ id = null, name, price, stock = 0 }) {
    this.id = id;
    this.name = Product.validateName(name);
    this.price = Product.validatePrice(price);
    this.stock = Product.validateStock(stock);
  }

  static validateName(name) {
    if (typeof name !== "string" || !name.trim()) {
      throw new Error("Product name is required");
    }

    const trimmedName = name.trim();

    if (trimmedName.length > 150) {
      throw new Error("Product name cannot exceed 150 characters");
    }

    return trimmedName;
  }

  static validatePrice(price) {
    const value = Number(price);

    if (!Number.isFinite(value) || value < 0.01) {
      throw new Error("Product price must be at least 0.01");
    }

    return value;
  }

  static validateStock(stock) {
    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error("Product stock must be a non-negative integer");
    }

    return stock;
  }

  updatePrice(newPrice) {
    this.price = Product.validatePrice(newPrice);
  }

  reduceStock(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Quantity must be a positive integer");
    }

    if (quantity > this.stock) {
      throw new Error("Insufficient stock");
    }

    this.stock -= quantity;
  }
}

module.exports = Product;