const express = require("express");
const controller = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { restrictTo } = require("../middleware/authorizationMiddleware");


const router = express.Router();

router.get("/users", protect, restrictTo("admin"), controller.getAllUsers);

module.exports = router;