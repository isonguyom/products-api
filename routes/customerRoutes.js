const express = require("express");
const controller = require("../controllers/customerController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/link", protect, controller.linkCustomer);

module.exports = router;