class ProductUpdate {
  constructor({ id, name, price, stock, updatedAt }) {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0.01) {
      throw new Error("Product update must have a valid price");
    }

    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error("Product update must have valid stock");
    }

    if (!updatedAt || Number.isNaN(Date.parse(updatedAt))) {
      throw new Error("Product update must have a valid updatedAt timestamp");
    }

    this.id = id;
    this.name = name;
    this.price = numericPrice;
    this.stock = stock;
    this.updatedAt = updatedAt;
  }
}

module.exports = ProductUpdate;