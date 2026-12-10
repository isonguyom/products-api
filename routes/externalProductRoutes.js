const express = require("express");
const externalProductController = require("../controllers/externalProductController");

const router = express.Router();

router.get("/", externalProductController.getExternalProducts);

router.get("/:id", externalProductController.getExternalProductById);

module.exports = router;
