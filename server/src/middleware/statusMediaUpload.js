const multer = require("multer");

const allowedMediaTypes = new Set([
  "image/avif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

const statusMediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!allowedMediaTypes.has(file.mimetype)) {
      const error = new Error("Choose a JPG, PNG, WebP, AVIF, MP4, WebM, or MOV file.");
      error.statusCode = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
});

module.exports = statusMediaUpload;
