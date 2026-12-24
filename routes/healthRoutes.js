const express = require("express");
const router = express.Router();

const healthController = require("../controllers/healthController");

router.get("/live", healthController.livenessCheck);
router.get("/ready", healthController.readinessCheck);

// Backward compatibility with the existing endpoint.
router.get("/", healthController.readinessCheck);

module.exports = router;