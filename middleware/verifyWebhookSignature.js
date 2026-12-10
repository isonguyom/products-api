
const crypto = require("node:crypto");

function verifyWebhookSignature(req, res, next) {
  try {
    const signature = req.headers["x-webhook-signature"];
    const timestamp = req.headers["x-webhook-timestamp"];
    const secret = process.env.WEBHOOK_SECRET;

    if (!secret) {
      throw new Error("Webhook secret is not configured.");
    }

    if (!signature || !timestamp || !req.rawBody) {
      return res.status(401).json({
        status: "fail",
        message: "Missing webhook signature or timestamp.",
      });
    }

    // Validate timestamp format.
    if (!/^\d{10}$/.test(timestamp)) {
      return res.status(401).json({
        status: "401",
        message: "Invalid webhook timestamp.",
      });
    }

    const currentTimestamp = Math.floor(Date.now() / 1000);
    const webhookTimestamp = Number(timestamp);

    const tolerance = 5 * 60;

    if (
      Math.abs(currentTimestamp - webhookTimestamp) > tolerance
    ) {
      return res.status(401).json({
        status: "fail",
        message: "Webhook timestamp expired.",
      });
    }

    // Validate signature format.
    const isValidHex =
      typeof signature === "string" &&
      signature.length === 64 &&
      [...signature].every((character) => {
        const code = character.charCodeAt(0);

        return (
          (code >= 48 && code <= 57) ||
          (code >= 65 && code <= 70) ||
          (code >= 97 && code <= 102)
        );
      });

    if (!isValidHex) {
      return res.status(401).json({
        status: "fail",
        message: "Invalid webhook signature.",
      });
    }

    // Recalculate signature using timestamp and raw body.
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}.${req.rawBody.toString("utf8")}`)
      .digest("hex");

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (!crypto.timingSafeEqual(receivedBuffer, expectedBuffer)) {
      return res.status(401).json({
        status: "fail",
        message: "Invalid webhook signature.",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = verifyWebhookSignature;
