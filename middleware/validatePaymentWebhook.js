function validatePaymentWebhook(req, res, next) {
  const { id, type, data } = req.body;

  if (
    typeof id !== "string" ||
    !id.trim() ||
    type !== "payment.successful" ||
    !data ||
    typeof data.transactionId !== "string" ||
    !data.transactionId.trim() ||
    typeof data.amount !== "number" ||
    data.amount <= 0 ||
    typeof data.currency !== "string" ||
    !data.currency.trim() ||
    data.status !== "successful"
  ) {
    return res.status(400).json({
      status: "fail",
      message: "Invalid payment webhook payload.",
    });
  }

  next();
}

module.exports = validatePaymentWebhook;