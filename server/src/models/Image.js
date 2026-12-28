const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    image: {
      public_id: { type: String, required: true },
      url: { type: String, required: true },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["gallery", "profile"],
      default: "gallery",
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

module.exports = mongoose.model("Image", imageSchema);
