const express = require("express");
const mongoose = require("mongoose");
const ContactMessage = require("../models/ContactMessage");
const authenticateToken = require("../middleware/authMiddleware");
const requireConfiguredAdmin = require("../middleware/requireConfiguredAdmin");

const router = express.Router();

router.get("/", authenticateToken, requireConfiguredAdmin, async (_req, res) => {
  try {
    const messages = await ContactMessage.find({})
      .sort({ created_at: -1 })
      .limit(200)
      .select("name email message read_at email_sent created_at")
      .lean();

    return res.json({
      messages: messages.map((message) => ({
        id: message._id.toString(),
        name: message.name,
        email: message.email,
        message: message.message,
        read: Boolean(message.read_at),
        email_sent: message.email_sent,
        created_at: message.created_at,
      })),
    });
  } catch (error) {
    console.error("List contact messages error:", error.message);
    return res.status(500).json({ error: "Could not load contact messages." });
  }
});

router.patch(
  "/:messageId/read",
  authenticateToken,
  requireConfiguredAdmin,
  async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.messageId)) {
      return res.status(400).json({ error: "Invalid contact message ID." });
    }

    try {
      const message = await ContactMessage.findByIdAndUpdate(
        req.params.messageId,
        { $set: { read_at: new Date() } },
        { new: true }
      ).select("_id read_at");

      if (!message) {
        return res.status(404).json({ error: "Contact message not found." });
      }

      return res.json({
        id: message._id.toString(),
        read: Boolean(message.read_at),
      });
    } catch (error) {
      console.error("Mark contact message read error:", error.message);
      return res.status(500).json({ error: "Could not update the message." });
    }
  }
);

module.exports = router;
