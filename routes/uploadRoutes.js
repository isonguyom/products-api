
const express = require("express");
const upload = require("../middleware/upload");
const verifyFile = require("../middleware/verifyFile");
const { protect } = require("../middleware/authMiddleware");
const uploadController = require("../controllers/uploadController");

const router = express.Router();

router.post(
  "/local",
  protect,
  upload.single("file"),
  verifyFile,
  (req, res) => {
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
  },
);

router.post(
  "/",
  protect,
  upload.single("file"),
  verifyFile,
  uploadController.uploadFile,
);

router.get(
  "/:filename",
  protect,
  uploadController.downloadFile,
);

module.exports = router;
