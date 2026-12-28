const mongoose = require("mongoose");

const liveShowReactionSchema = new mongoose.Schema(
  {
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LiveShow",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    emoji: {
      type: String,
      enum: ["😂", "❤️", "👏", "🔥", "😍", "👍", "🎉", "💯"],
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

liveShowReactionSchema.index({ show: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("LiveShowReaction", liveShowReactionSchema);
