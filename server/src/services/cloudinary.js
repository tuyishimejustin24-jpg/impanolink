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

module.exports = { deleteImage, isCloudinaryConfigured, uploadImage };
