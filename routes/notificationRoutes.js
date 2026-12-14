
const express = require("express");
const controller = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", controller.getMyNotifications);
router.patch("/:id/read", controller.markAsRead);

module.exports = router;
