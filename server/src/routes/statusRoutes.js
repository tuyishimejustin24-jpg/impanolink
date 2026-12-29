const express = require("express");
const mongoose = require("mongoose");
const StatusStory = require("../models/StatusStory");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const statusMediaUpload = require("../middleware/statusMediaUpload");
const { deleteStatusMedia, uploadStatusMedia } = require("../services/cloudinary");

const MAX_STATUS_AGE_MS = 24 * 60 * 60 * 1000;
const router = express.Router();

function formatComment(comment, user) {
  const userId = user?._id?.toString() || comment.user_id?._id?.toString() ||
    comment.user_id?.toString() || "";
  return {
    id: comment._id.toString(),
    user: user
      ? {
          id: userId,
          name: user.chat_settings?.displayName || user.full_name,
        }
      : { id: userId, name: "ImpanoLink user" },
    text: comment.text,
    created_at: comment.created_at,
  };
}

function formatStory(story, currentUserId) {
  const author = story.user_id;
  const comments = story.comments || [];
  return {
    id: story._id.toString(),
    user: {
      id: author?._id?.toString() || story.user_id.toString(),
      name: author?.chat_settings?.displayName || author?.full_name || "ImpanoLink user",
    },
    text: story.text,
    media_type: story.media_type,
    media_url: story.media_url,
    likes: (story.likes || []).length,
    liked: (story.likes || []).some((userId) => userId.toString() === currentUserId),
    comment_count: comments.length,
    comments: comments.slice(-20).map((comment) =>
      formatComment(comment, comment.user_id)
    ),
    expires_at: story.expires_at,
    created_at: story.created_at,
  };
}

router.get("/", authenticateToken, async (req, res) => {
  try {
    const stories = await StatusStory.find({
      expires_at: { $gt: new Date() },
    })
      .sort({ created_at: -1 })
      .limit(100)
      .populate("user_id", "full_name chat_settings.displayName")
      .populate("comments.user_id", "full_name chat_settings.displayName");

    return res.json({
      statuses: stories.map((story) => formatStory(story, req.user.id)),
    });
  } catch (error) {
    console.error("Load statuses error:", error.message);
    return res.status(500).json({ error: "Could not load statuses." });
  }
});

router.post(
  "/",
  authenticateToken,
  statusMediaUpload.single("media"),
  async (req, res) => {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (text.length > 500) {
      return res.status(400).json({ error: "Status text must be 500 characters or fewer." });
    }
    if (!text && !req.file) {
      return res.status(400).json({ error: "Add text, a photo, or a short video." });
    }

    let uploaded = null;
    let createdStoryId = null;
    const mediaType = req.file?.mimetype.startsWith("video/")
      ? "video"
      : req.file
        ? "image"
        : null;

    try {
      if (req.file) {
        uploaded = await uploadStatusMedia(req.file.buffer, mediaType);
      }

      const story = await StatusStory.create({
        user_id: req.user.id,
        text,
        media_type: mediaType,
        media_url: uploaded?.secure_url || null,
        media_public_id: uploaded?.public_id || null,
        expires_at: new Date(Date.now() + MAX_STATUS_AGE_MS),
      });
      createdStoryId = story._id;

      const populatedStory = await StatusStory.findById(story._id)
        .populate("user_id", "full_name chat_settings.displayName")
        .populate("comments.user_id", "full_name chat_settings.displayName");

      return res.status(201).json({
        status: formatStory(populatedStory, req.user.id),
      });
    } catch (error) {
      if (createdStoryId) {
        try {
          await StatusStory.deleteOne({ _id: createdStoryId, user_id: req.user.id });
        } catch (cleanupError) {
          console.error(
            "Could not remove a partially created status:",
            cleanupError.message
          );
        }
      }
      if (uploaded?.public_id) {
        try {
          await deleteStatusMedia(uploaded.public_id, mediaType);
        } catch (cleanupError) {
          console.error(
            "Could not remove an unlinked status upload:",
            cleanupError.message
          );
        }
      }
      if (error.statusCode === 503) {
        return res.status(503).json({ error: error.message });
      }
      console.error("Create status error:", error.message);
      return res.status(502).json({ error: "Could not publish this status." });
    }
  }
);

router.post("/:statusId/like", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.statusId)) {
    return res.status(400).json({ error: "Invalid status ID." });
  }

  try {
    const story = await StatusStory.findOne({
      _id: req.params.statusId,
      expires_at: { $gt: new Date() },
    }).select("likes");
    if (!story) return res.status(404).json({ error: "Status not found or expired." });

    const alreadyLiked = story.likes.some(
      (userId) => userId.toString() === req.user.id
    );
    const updated = await StatusStory.findOneAndUpdate(
      { _id: story._id, expires_at: { $gt: new Date() } },
      alreadyLiked
        ? { $pull: { likes: req.user.id } }
        : { $addToSet: { likes: req.user.id } },
      { new: true }
    ).select("likes");

    if (!updated) return res.status(404).json({ error: "Status not found or expired." });
    return res.json({
      liked: !alreadyLiked,
      likes: updated.likes.length,
    });
  } catch (error) {
    console.error("Update status like error:", error.message);
    return res.status(500).json({ error: "Could not update this like." });
  }
});

router.post("/:statusId/comments", authenticateToken, async (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!mongoose.Types.ObjectId.isValid(req.params.statusId)) {
    return res.status(400).json({ error: "Invalid status ID." });
  }
  if (!text || text.length > 500) {
    return res.status(400).json({ error: "Comment must contain 1 to 500 characters." });
  }

  try {
    const story = await StatusStory.findOne({
      _id: req.params.statusId,
      expires_at: { $gt: new Date() },
    });
    if (!story) return res.status(404).json({ error: "Status not found or expired." });

    const user = await User.findById(req.user.id).select(
      "full_name chat_settings.displayName"
    );
    if (!user) return res.status(404).json({ error: "Your account was not found." });

    story.comments.push({ user_id: req.user.id, text });
    if (story.comments.length > 50) story.comments.shift();
    await story.save();

    const savedComment = story.comments[story.comments.length - 1];
    return res.status(201).json({
      comment: formatComment(savedComment, user),
    });
  } catch (error) {
    console.error("Create status comment error:", error.message);
    return res.status(500).json({ error: "Could not add this comment." });
  }
});

router.delete("/:statusId", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.statusId)) {
    return res.status(400).json({ error: "Invalid status ID." });
  }

  try {
    const story = await StatusStory.findOne({
      _id: req.params.statusId,
      user_id: req.user.id,
    });
    if (!story) return res.status(404).json({ error: "Status not found." });

    if (story.media_public_id) {
      await deleteStatusMedia(story.media_public_id, story.media_type);
    }
    await story.deleteOne();
    return res.json({ deleted: true });
  } catch (error) {
    if (error.statusCode === 503) {
      return res.status(503).json({ error: error.message });
    }
    console.error("Delete status error:", error.message);
    return res.status(502).json({ error: "Could not delete this status." });
  }
});

module.exports = router;
