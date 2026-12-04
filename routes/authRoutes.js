const express = require("express");
const controller = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");
const { registerSchema, loginSchema } = require("../validators/authValidator");
const {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
} = require("../middleware/rateLimiter");

const router = express.Router();

router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  controller.register,
);
router.post("/login", loginLimiter, validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.get("/me", protect, controller.getMe);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  controller.forgotPassword,
);
router.post("/reset-password", resetPasswordLimiter, controller.resetPassword);

module.exports = router;
