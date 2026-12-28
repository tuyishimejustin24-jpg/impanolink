const mongoose = require("mongoose");
const Category = require("../models/Category");
const Image = require("../models/Image");
const Like = require("../models/Like");
const User = require("../models/User");
const { deleteImage, uploadImage } = require("../services/cloudinary");

const MAX_PAGE_SIZE = 50;

function formatImage(image, likeCount = 0) {
  return {
    id: image._id.toString(),
    image: image.image,
    owner_id: image.owner?.toString() || null,
    category_id: image.category?._id?.toString() || image.category?.toString() || null,
    category_name: image.category?.categoryName || null,
    purpose: image.purpose || "gallery",
    like_count: likeCount,
    created_at: image.createdAt,
  };
}

async function loadLikeCounts(imageIds) {
  const rows = await Like.aggregate([
    { $match: { imageID: { $in: imageIds } } },
    { $group: { _id: "$imageID", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [row._id.toString(), row.count]));
}

async function listImages(req, res) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = Number.parseInt(req.query.limit, 10) || 24;
  const limit = Math.min(Math.max(requestedLimit, 1), MAX_PAGE_SIZE);

  try {
    const images = await Image.find({
      $or: [{ purpose: "gallery" }, { purpose: { $exists: false } }],
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("category", "categoryName")
      .lean();
    const imageIds = images.map((image) => image._id);
    const likeCounts = await loadLikeCounts(imageIds);

    return res.json({
      images: images.map((image) =>
        formatImage(image, likeCounts.get(image._id.toString()) || 0)
      ),
      page,
      limit,
    });
  } catch (error) {
    console.error("List images error:", error.message);
    return res.status(500).json({ error: "Could not load images." });
  }
}

async function listMyImages(req, res) {
  const filter = { owner: req.user.id };
  if (req.query.purpose) {
    if (!["gallery", "profile"].includes(req.query.purpose)) {
      return res.status(400).json({ error: "Invalid image purpose." });
    }
    filter.purpose = req.query.purpose;
  }

  try {
    const images = await Image.find(filter)
      .sort({ createdAt: -1 })
      .limit(MAX_PAGE_SIZE)
      .populate("category", "categoryName")
      .lean();
    const likeCounts = await loadLikeCounts(images.map((image) => image._id));

    return res.json({
      images: images.map((image) =>
        formatImage(image, likeCounts.get(image._id.toString()) || 0)
      ),
    });
  } catch (error) {
    console.error("List my images error:", error.message);
    return res.status(500).json({ error: "Could not load your images." });
  }
}

async function uploadImageForUser(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "Please choose an image to upload." });
  }

  const purpose = req.body.purpose || "gallery";
  if (!["gallery", "profile"].includes(purpose)) {
    return res.status(400).json({ error: "Choose a valid image purpose." });
  }

  let category = null;
  if (req.body.category_id) {
    if (!mongoose.Types.ObjectId.isValid(req.body.category_id)) {
      return res.status(400).json({ error: "Invalid category ID." });
    }
    category = await Category.findById(req.body.category_id);
    if (!category) {
      return res.status(404).json({ error: "Category not found." });
    }
  }

  let uploaded;
  try {
    uploaded = await uploadImage(req.file.buffer);
  } catch (error) {
    if (error.statusCode === 503) {
      return res.status(503).json({ error: error.message });
    }
    console.error("Cloudinary image upload error:", error.message);
    return res.status(502).json({ error: "Could not upload the image." });
  }

  try {
    const image = await Image.create({
      image: { public_id: uploaded.public_id, url: uploaded.secure_url },
      owner: req.user.id,
      category: category?._id || null,
      purpose,
    });

    return res.status(201).json({
      image: {
        ...formatImage(image, 0),
        category_name: category?.categoryName || null,
      },
    });
  } catch (error) {
    try {
      await deleteImage(uploaded.public_id);
    } catch (cleanupError) {
      console.error(
        "Could not remove an unlinked Cloudinary upload:",
        cleanupError.message
      );
    }
    console.error("Save uploaded image error:", error.message);
    return res.status(500).json({ error: "Could not save the uploaded image." });
  }
}

async function deleteImageForUser(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.imageId)) {
    return res.status(400).json({ error: "Invalid image ID." });
  }

  try {
    const image = await Image.findById(req.params.imageId);
    if (!image) {
      return res.status(404).json({ error: "Image not found." });
    }

    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const userIsAdmin = adminEmails.length
      ? await User.findById(req.user.id).then((user) =>
          adminEmails.includes(user?.email?.toLowerCase())
        )
      : false;

    if (image.owner?.toString() !== req.user.id && !userIsAdmin) {
      return res.status(403).json({ error: "You cannot delete this image." });
    }

    await deleteImage(image.image.public_id);
    await Promise.all([
      Like.deleteMany({ imageID: image._id }),
      image.deleteOne(),
    ]);

    return res.json({ deleted: true });
  } catch (error) {
    if (error.statusCode === 503) {
      return res.status(503).json({ error: error.message });
    }
    console.error("Delete image error:", error.message);
    return res.status(500).json({ error: "Could not delete the image." });
  }
}

module.exports = {
  deleteImageForUser,
  listImages,
  listMyImages,
  uploadImageForUser,
};
