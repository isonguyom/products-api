const express = require("express");
const controller = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, controller.getAllProducts);
router.get("/updates", protect, controller.getProductUpdates);
router.get("/updates/long-poll", protect, controller.longPollProductUpdates);
router.get("/updates/stream", protect, controller.subscribeToProductUpdates);
router.get("/:id", controller.getProductById);
router.post("/", controller.createProduct);
router.patch("/:id", controller.updateProduct);

module.exports = router;
