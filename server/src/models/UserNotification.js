const mongoose = require("mongoose");

const userNotificationSchema = new mongoose.Schema(
  {
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "live-show-scheduled",
        "live-show-started",
        "direct-message",
        "group-join-request",
        "group-join-approved",
        "group-join-rejected",
        "group-member-added",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    show_id: {
      type: String,
      default: null,
    },
    group_id: {
      type: String,
      default: null,
    },
    related_user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    read_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

userNotificationSchema.index({ recipient_id: 1, created_at: -1 });

module.exports = mongoose.model("UserNotification", userNotificationSchema);
