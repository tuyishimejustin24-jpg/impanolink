const mongoose = require("mongoose");

const statusCommentSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

const statusStorySchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    media_type: {
      type: String,
      enum: ["image", "video", null],
      default: null,
    },
    media_url: {
      type: String,
      default: null,
    },
    media_public_id: {
      type: String,
      default: null,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    comments: [statusCommentSchema],
    expires_at: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

statusStorySchema.index({ expires_at: 1, created_at: -1 });

module.exports = mongoose.model("StatusStory", statusStorySchema);
