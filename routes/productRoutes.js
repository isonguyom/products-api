const express = require("express");
const controller = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();


router.get("/", protect, controller.getAllProducts);
router.get("/:id", controller.getProductById);
router.post("/", controller.createProduct);
router.patch("/:id", controller.updateProduct);

module.exports = router;