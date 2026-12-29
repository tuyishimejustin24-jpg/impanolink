
const mongoose = require("mongoose");
const crypto = require("crypto");

const groupJoinRequestSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requested_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    invite_code: {
      type: String,
      default: () => crypto.randomBytes(24).toString("hex"),
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    discoverable: {
      type: Boolean,
      default: true,
    },

    join_requests: [groupJoinRequestSchema],
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

module.exports = mongoose.model("Group", groupSchema);
