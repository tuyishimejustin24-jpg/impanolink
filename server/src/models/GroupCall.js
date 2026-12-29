const mongoose = require("mongoose");

const groupCallSchema = new mongoose.Schema(
  {
    group_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    room_name: {
      type: String,
      required: true,
      unique: true,
    },
    started_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    media_type: {
      type: String,
      enum: ["voice", "video"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "ended"],
      default: "active",
      required: true,
    },
    started_at: {
      type: Date,
      default: Date.now,
    },
    ended_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

groupCallSchema.index(
  { group_id: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
    name: "one_active_call_per_group",
  }
);

module.exports = mongoose.model("GroupCall", groupCallSchema);
