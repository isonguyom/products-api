
const multer = require("multer");

function multerErrorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    let message = "File upload failed.";

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File is too large. Maximum allowed size is 5 MB.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Only one file can be uploaded at a time.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field.";
    }

    return res.status(400).json({
      status: "fail",
      message,
    });
  }

  next(err);
}

module.exports = multerErrorHandler;
