class PaymentService {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.payments = [];
  }

  completePayment(payment) {
    this.payments.push(payment);

    console.log("Payment completed:", payment);

    this.eventBus.publish("PAYMENT_COMPLETED", payment);
  }

  getPayments() {
    return this.payments;
  }
}

module.exports = PaymentService;
