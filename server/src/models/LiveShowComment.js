const mongoose = require("mongoose");

const liveShowCommentSchema = new mongoose.Schema(
  {
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LiveShow",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    display_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

liveShowCommentSchema.index({ show: 1, created_at: -1 });

module.exports = mongoose.model("LiveShowComment", liveShowCommentSchema);
