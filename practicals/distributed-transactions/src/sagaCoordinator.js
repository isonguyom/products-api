class SagaCoordinator {
  constructor(orderService, paymentService, inventoryService) {
    this.orderService = orderService;
    this.paymentService = paymentService;
    this.inventoryService = inventoryService;
  }

  execute(order) {
    let paymentCompleted = false;
    let stockReserved = false;

    this.orderService.createOrder(order);

    try {
      this.paymentService.processPayment(
        order.id,
        order.amount
      );

      paymentCompleted = true;

      this.inventoryService.reserveStock(
        order.id,
        order.product,
        order.quantity
      );

      stockReserved = true;

      this.orderService.confirmOrder(order.id);

      return {
        success: true,
        message: "Order completed successfully",
      };
    } catch (error) {
      console.log("Saga failed:", error.message);

      // Compensate in reverse order.
      if (stockReserved) {
        this.inventoryService.releaseStock(order.id);
      }

      if (paymentCompleted) {
        this.paymentService.refundPayment(order.id);
      }

      this.orderService.cancelOrder(order.id);

      return {
        success: false,
        message: error.message,
      };
    }
  }
}

module.exports = SagaCoordinator;