const mongoose = require("mongoose");
const Image = require("../models/Image");
const Like = require("../models/Like");

async function updateLike(req, res, liked) {
  if (!mongoose.Types.ObjectId.isValid(req.params.imageId)) {
    return res.status(400).json({ error: "Invalid image ID." });
  }

  try {
    const image = await Image.findOne({
      _id: req.params.imageId,
      purpose: "gallery",
    }).select("_id");
    if (!image) {
      return res.status(404).json({ error: "Image not found." });
    }

    if (liked) {
      await Like.updateOne(
        { userID: req.user.id, imageID: image._id },
        { $setOnInsert: { userID: req.user.id, imageID: image._id } },
        { upsert: true }
      );
    } else {
      await Like.deleteOne({ userID: req.user.id, imageID: image._id });
    }

    const likeCount = await Like.countDocuments({ imageID: image._id });
    return res.json({ image_id: image._id.toString(), liked, like_count: likeCount });
  } catch (error) {
    if (error.code === 11000 && liked) {
      const likeCount = await Like.countDocuments({
        imageID: req.params.imageId,
      });
      return res.json({
        image_id: req.params.imageId,
        liked: true,
        like_count: likeCount,
      });
    }

    console.error("Update image like error:", error.message);
    return res.status(500).json({ error: "Could not update this like." });
  }
}

function likeImage(req, res) {
  return updateLike(req, res, true);
}

function unlikeImage(req, res) {
  return updateLike(req, res, false);
}

module.exports = { likeImage, unlikeImage };
