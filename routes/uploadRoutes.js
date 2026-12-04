const express = require("express");
const upload = require("../middleware/upload");
const verifyFile = require("../middleware/verifyFile");

const router = express.Router();

router.post("/", upload.single("file"), verifyFile, (req, res) => {
  res.status(200).json({
    status: "success",
    message: "File uploaded successfully",
    file: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.detectedMimeType,
      size: req.file.size,
      extension: req.file.detectedExtension,
    },
  });
});

module.exports = router;
