const express = require("express");
const mongoose = require("mongoose");
const UserNotification = require("../models/UserNotification");
const authenticateToken = require("../middleware/authMiddleware");
const { formatUserNotification } = require("../services/userNotifications");

const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
  try {
    const notifications = await UserNotification.find({
      recipient_id: req.user.id,
    })
      .sort({ created_at: -1 })
      .limit(100)
      .populate(
        "related_user_id",
        "full_name chat_settings.displayName chat_settings.talent chat_settings.bio"
      );

    return res.json({
      notifications: notifications.map((notification) =>
        formatUserNotification(notification, notification.related_user_id)
      ),
    });
  } catch (error) {
    console.error("Load notifications error:", error.message);
    return res.status(500).json({ error: "Could not load notifications." });
  }
});

router.post("/:notificationId/read", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.notificationId)) {
    return res.status(400).json({ error: "Invalid notification ID." });
  }

  try {
    const notification = await UserNotification.findOneAndUpdate(
      {
        _id: req.params.notificationId,
        recipient_id: req.user.id,
        read_at: null,
      },
      { $set: { read_at: new Date() } },
      { new: true }
    ).populate(
      "related_user_id",
      "full_name chat_settings.displayName chat_settings.talent chat_settings.bio"
    );

    if (!notification) {
      const exists = await UserNotification.exists({
        _id: req.params.notificationId,
        recipient_id: req.user.id,
      });
      if (!exists) {
        return res.status(404).json({ error: "Notification not found." });
      }

      return res.json({ read: true });
    }

    return res.json({
      notification: formatUserNotification(
        notification,
        notification.related_user_id
      ),
    });
  } catch (error) {
    console.error("Mark notification read error:", error.message);
    return res.status(500).json({ error: "Could not update notification." });
  }
});

module.exports = router;
