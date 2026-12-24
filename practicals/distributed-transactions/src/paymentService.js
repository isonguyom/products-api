class PaymentService {
  constructor() {
    this.payments = [];
  }

  processPayment(orderId, amount) {
    const payment = {
      orderId,
      amount,
      status: "COMPLETED",
    };

    this.payments.push(payment);

    console.log("Payment completed:", orderId);

    return payment;
  }

  refundPayment(orderId) {
    const payment = this.payments.find(
      (item) => item.orderId === orderId
    );

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status === "REFUNDED") {
      return payment;
    }

    payment.status = "REFUNDED";

    console.log("Payment refunded:", orderId);

    return payment;
  }

  getPayment(orderId) {
    return this.payments.find(
      (item) => item.orderId === orderId
    );
  }
}

module.exports = PaymentService;