
const fs = require("fs/promises");
const storageService = require("../services/storageService");

async function downloadFile(req, res, next) {
  try {
    const { filename } = req.params;

    const validFilename =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|pdf)$/i;

    if (!validFilename.test(filename)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid filename.",
      });
    }

    const key = `uploads/${filename}`;
    const file = await storageService.getFile(key);

    res.set({
      "Content-Type": file.ContentType,
      "Content-Length": file.ContentLength,
      "Content-Disposition": `attachment; filename="${filename}"`,
    });

    file.Body.on("error", (error) => {
      if (!res.headersSent) {
        return next(error);
      }

      res.destroy(error);
    });

    file.Body.pipe(res);
  } catch (error) {
    if (
      error.name === "NoSuchKey" ||
      error.$metadata?.httpStatusCode === 404
    ) {
      return res.status(404).json({
        status: "fail",
        message: "File not found.",
      });
    }

    next(error);
  }
}

async function uploadFile(req, res, next) {
  try {
    const uploadedFile = await storageService.uploadFile(req.file);

    await fs.unlink(req.file.path);

    return res.status(201).json({
      status: "success",
      message: "File uploaded successfully to Cloudflare R2.",
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.detectedMimeType,
        size: req.file.size,
        extension: req.file.detectedExtension,
        key: uploadedFile.key,
        etag: uploadedFile.etag,
      },
    });
  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    next(error);
  }
}

module.exports = {
  downloadFile,
  uploadFile,
};
