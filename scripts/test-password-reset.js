require("dotenv").config();

const { PasswordReset } = require("../models");

const {
  requestPasswordReset,
  resetPassword,
} = require("../services/authService");

const {
  hashPasswordResetToken,
} = require("../utils/passwordResetToken");

async function test() {
  try {
    const token = await requestPasswordReset(
      "validation.test@example.com",
    );

    console.log("Fresh reset token:", token);
  } catch (error) {
    console.error(error);
  } finally {
    process.exit();
  }
}

test();
