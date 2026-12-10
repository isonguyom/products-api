const express = require("express");
const webhookController = require("../controllers/webhookController");
const validatePaymentWebhook = require("../middleware/validatePaymentWebhook");
const verifyWebhookSignature = require("../middleware/verifyWebhookSignature");

const router = express.Router();

router.post(
  "/payment",
  verifyWebhookSignature,
  validatePaymentWebhook,
  webhookController.receivePaymentWebhook,
);

module.exports = router;