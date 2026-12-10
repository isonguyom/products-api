const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

async function verifyFile(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: "fail",
        message: "Please upload a file.",
      });
    }

    const { fileTypeFromFile } = await import("file-type");

    const detectedType = await fileTypeFromFile(req.file.path);

    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];

    // Validate actual file content
    if (
      !detectedType ||
      !allowedTypes.includes(detectedType.mime) ||
      detectedType.mime !== req.file.mimetype
    ) {
      await fs.unlink(req.file.path);

      return res.status(400).json({
        status: "fail",
        message:
          "Invalid file content. Only JPEG, PNG, and PDF files are allowed.",
      });
    }

    // Validate original filename extension
    const originalExtension = path
      .extname(req.file.originalname)
      .toLowerCase()
      .slice(1);

    if (originalExtension !== detectedType.ext) {
      await fs.unlink(req.file.path);

      return res.status(400).json({
        status: "fail",
        message: "File extension mismatch.",
      });
    }

    req.file.detectedMimeType = detectedType.mime;
    req.file.detectedExtension = detectedType.ext;

    const newFilename = `${crypto.randomUUID()}.${detectedType.ext}`;
    const newPath = path.join(path.dirname(req.file.path), newFilename);

    await fs.rename(req.file.path, newPath);

    req.file.filename = newFilename;
    req.file.path = newPath;

    next();
  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    next(error);
  }
}

module.exports = verifyFile;
