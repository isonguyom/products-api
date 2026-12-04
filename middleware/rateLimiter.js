const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    status: "fail",
    message: "Too many login attempts. Please try again later.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  message: {
    status: "fail",
    message: "Too many registration attempts. Please try again later.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    status: "fail",
    message: "Too many password reset requests. Please try again later.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    status: "fail",
    message: "Too many password reset attempts. Please try again later.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

module.exports = {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
};
