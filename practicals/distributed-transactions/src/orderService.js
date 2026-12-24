class OrderService {
  constructor() {
    this.orders = [];
  }

  createOrder(order) {
    const newOrder = {
      ...order,
      status: "PENDING",
    };

    this.orders.push(newOrder);

    console.log("Order created:", newOrder.id);

    return newOrder;
  }

  cancelOrder(orderId) {
    const order = this.orders.find(
      (item) => item.id === orderId
    );

    if (!order) {
      throw new Error("Order not found");
    }

    order.status = "CANCELLED";

    console.log("Order cancelled:", orderId);
  }

  confirmOrder(orderId) {
    const order = this.orders.find(
      (item) => item.id === orderId
    );

    if (!order) {
      throw new Error("Order not found");
    }

    order.status = "CONFIRMED";

    console.log("Order confirmed:", orderId);
  }

  getOrder(orderId) {
    return this.orders.find(
      (item) => item.id === orderId
    );
  }
}

module.exports = OrderService;