class InventoryService {
  constructor() {
    this.stock = {
      laptop: 10,
      keyboard: 20,
    };

    this.reservations = [];
  }

  reserveStock(orderId, product, quantity) {
    const available = this.stock[product] || 0;

    if (available < quantity) {
      throw new Error("Insufficient stock");
    }

    this.stock[product] -= quantity;

    this.reservations.push({
      orderId,
      product,
      quantity,
      status: "RESERVED",
    });

    console.log("Stock reserved:", product, quantity);

    return true;
  }

  releaseStock(orderId) {
    const reservation = this.reservations.find(
      (item) => item.orderId === orderId
    );

    if (!reservation) {
      return false;
    }

    if (reservation.status === "RELEASED") {
      return false;
    }

    this.stock[reservation.product] += reservation.quantity;
    reservation.status = "RELEASED";

    console.log("Stock released:", orderId);

    return true;
  }

  getStock(product) {
    return this.stock[product] || 0;
  }
}

module.exports = InventoryService;