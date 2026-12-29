const { v2: cloudinary } = require("cloudinary");

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function uploadImage(buffer) {
  if (!isCloudinaryConfigured()) {
    const error = new Error("Image uploads are not configured on the server.");
    error.statusCode = 503;
    throw error;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "impanolink",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif", "heic", "heif"],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary returned no upload result."));
          return;
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

function uploadStatusMedia(buffer, mediaType) {
  if (!isCloudinaryConfigured()) {
    const error = new Error("Status media uploads are not configured on the server.");
    error.statusCode = 503;
    throw error;
  }
  if (!["image", "video"].includes(mediaType)) {
    throw new Error("Choose a valid status media type.");
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "impanolink/statuses",
        resource_type: mediaType,
        allowed_formats:
          mediaType === "image"
            ? ["jpg", "jpeg", "png", "webp", "avif"]
            : ["mp4", "webm", "mov"],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary returned no status media result."));
          return;
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

async function deleteImage(publicId) {
  if (!isCloudinaryConfigured()) {
    const error = new Error("Image storage is not configured on the server.");
    error.statusCode = 503;
    throw error;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

async function deleteStatusMedia(publicId, mediaType) {
  if (!isCloudinaryConfigured()) {
    const error = new Error("Status media storage is not configured on the server.");
    error.statusCode = 503;
    throw error;
  }
  if (!["image", "video"].includes(mediaType)) {
    throw new Error("Choose a valid status media type.");
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary.uploader.destroy(publicId, { resource_type: mediaType });
}

module.exports = {
  deleteImage,
  deleteStatusMedia,
  isCloudinaryConfigured,
  uploadImage,
  uploadStatusMedia,
};
