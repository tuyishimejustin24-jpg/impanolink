const mongoose = require("mongoose");

const liveShowVoteSchema = new mongoose.Schema(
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
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

liveShowVoteSchema.index({ show: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("LiveShowVote", liveShowVoteSchema);
