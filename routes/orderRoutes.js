const express = require("express");
const controller = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:orderId", protect, controller.getOrder);
router.post("/", protect, controller.createOrder);

module.exports = router;