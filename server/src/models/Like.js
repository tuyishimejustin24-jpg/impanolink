const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
  {
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Image",
      required: true,
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

likeSchema.index({ userID: 1, imageID: 1 }, { unique: true });
likeSchema.index({ imageID: 1 });

module.exports = mongoose.model("like", likeSchema);
