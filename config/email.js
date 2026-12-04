
const nodemailer = require("nodemailer");
const logger = require("../utils/logger");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

async function verifyEmailConnection() {
  try {
    await transporter.verify();

    logger.info("Gmail SMTP connection successful");
  } catch (error) {
    logger.error(
      { err: error },
      "Gmail SMTP connection failed"
    );

    throw error;
  }
}

async function sendEmail({ to, subject, text, html }) {
  return transporter.sendMail({
    from: `"Products API" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
}

module.exports = {
  transporter,
  verifyEmailConnection,
  sendEmail,
};
