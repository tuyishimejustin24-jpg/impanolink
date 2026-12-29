const express = require("express");
const mongoose = require("mongoose");
const DirectConversation = require("../models/DirectConversation");
const DirectMessage = require("../models/DirectMessage");
const Group = require("../models/Group");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const { createUserNotification } = require("../services/userNotifications");

const router = express.Router();

function participantKey(firstId, secondId) {
  return [firstId.toString(), secondId.toString()].sort().join(":");
}

function formatUser(user) {
  return {
    id: user._id.toString(),
    name: user.chat_settings?.displayName || user.full_name,
    talent: user.chat_settings?.talent || "",
    bio: user.chat_settings?.bio || "",
  };
}

function formatDirectMessage(item) {
  const sender = item.sender_id;
  return {
    id: item._id.toString(),
    conversation_id: item.conversation_id.toString(),
    sender_id: sender?._id?.toString() || item.sender_id.toString(),
    sender_name:
      sender?.chat_settings?.displayName || sender?.full_name || "User",
    recipient_id: item.recipient_id.toString(),
    message: item.message,
    created_at: item.created_at,
    read_at: item.read_at,
  };
}

async function findOrCreateConversation(firstId, secondId) {
  const key = participantKey(firstId, secondId);
  let conversation = await DirectConversation.findOne({ participant_key: key });
  if (conversation) return conversation;

  try {
    conversation = await DirectConversation.create({
      participant_key: key,
      participants: [firstId, secondId],
    });
    return conversation;
  } catch (error) {
    if (error.code !== 11000) throw error;
    return DirectConversation.findOne({ participant_key: key });
  }
}

async function canReceiveMessage(senderId, recipient) {
  const privacy = recipient.chat_settings?.privacy || "Everyone";
  if (privacy === "Nobody") return false;
  if (privacy !== "Group members") return true;

  return Boolean(
    await Group.exists({
      members: { $all: [senderId, recipient._id] },
    })
  );
}

router.get("/", authenticateToken, async (req, res) => {
  try {
    const conversations = await DirectConversation.find({
      participants: req.user.id,
    })
      .sort({ last_message_at: -1, updated_at: -1 })
      .limit(100)
      .populate(
        "participants",
        "full_name chat_settings.displayName chat_settings.talent chat_settings.bio"
      );
    const unreadCounts = await DirectMessage.aggregate([
      {
        $match: {
          recipient_id: new mongoose.Types.ObjectId(req.user.id),
          read_at: null,
        },
      },
      { $group: { _id: "$conversation_id", count: { $sum: 1 } } },
    ]);
    const unreadByConversation = new Map(
      unreadCounts.map((item) => [item._id.toString(), item.count])
    );

    return res.json({
      conversations: conversations.map((conversation) => {
        const otherUser = conversation.participants.find(
          (user) => user._id.toString() !== req.user.id
        );

        return {
          id: conversation._id.toString(),
          user: otherUser ? formatUser(otherUser) : null,
          last_message: conversation.last_message,
          last_message_at: conversation.last_message_at,
          unread_count:
            unreadByConversation.get(conversation._id.toString()) || 0,
        };
      }),
    });
  } catch (error) {
    console.error("List direct conversations error:", error.message);
    return res.status(500).json({ error: "Could not load your inbox." });
  }
});

router.get("/:userId/messages", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
    return res.status(400).json({ error: "Invalid user ID." });
  }
  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: "You cannot message yourself." });
  }

  try {
    const user = await User.findById(req.params.userId).select(
      "full_name chat_settings.displayName chat_settings.talent chat_settings.bio chat_settings.privacy"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const conversation = await DirectConversation.findOne({
      participant_key: participantKey(req.user.id, user._id),
      participants: req.user.id,
    });
    const messages = conversation
      ? await DirectMessage.find({ conversation_id: conversation._id })
          .sort({ created_at: -1 })
          .limit(200)
          .populate("sender_id", "full_name chat_settings.displayName")
      : [];

    return res.json({
      user: formatUser(user),
      conversation_id: conversation?._id.toString() || null,
      messages: messages.reverse().map(formatDirectMessage),
    });
  } catch (error) {
    console.error("Load direct messages error:", error.message);
    return res.status(500).json({ error: "Could not load this conversation." });
  }
});

router.post("/:userId/read", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
    return res.status(400).json({ error: "Invalid user ID." });
  }

  try {
    const conversation = await DirectConversation.findOne({
      participant_key: participantKey(req.user.id, req.params.userId),
      participants: req.user.id,
    });
    if (!conversation) return res.json({ read: true });

    await DirectMessage.updateMany(
      {
        conversation_id: conversation._id,
        recipient_id: req.user.id,
        read_at: null,
      },
      { $set: { read_at: new Date() } }
    );

    req.app.get("io").to(`user:${req.params.userId}`).emit("direct:read", {
      conversation_id: conversation._id.toString(),
      reader_id: req.user.id,
    });

    return res.json({ read: true });
  } catch (error) {
    console.error("Mark direct messages read error:", error.message);
    return res.status(500).json({ error: "Could not mark messages as read." });
  }
});

router.post("/:userId/messages", authenticateToken, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
    return res.status(400).json({ error: "Invalid user ID." });
  }
  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: "You cannot message yourself." });
  }

  const message =
    typeof req.body.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 5000) {
    return res.status(400).json({
      error: "Message must contain 1 to 5000 characters.",
    });
  }

  try {
    const recipient = await User.findById(req.params.userId).select(
      "full_name chat_settings.displayName chat_settings.talent chat_settings.bio chat_settings.privacy"
    );
    if (!recipient) {
      return res.status(404).json({ error: "User not found." });
    }
    if (!(await canReceiveMessage(req.user.id, recipient))) {
      return res.status(403).json({
        error: "This user only accepts messages from group members or nobody.",
      });
    }

    const conversation = await findOrCreateConversation(
      req.user.id,
      recipient._id
    );
    const savedMessage = await DirectMessage.create({
      conversation_id: conversation._id,
      sender_id: req.user.id,
      recipient_id: recipient._id,
      message,
    });
    const sender = await User.findById(req.user.id).select(
      "full_name chat_settings.displayName chat_settings.talent chat_settings.bio"
    );
    const messageData = {
      id: savedMessage._id.toString(),
      conversation_id: conversation._id.toString(),
      sender_id: req.user.id,
      sender_name:
        sender?.chat_settings?.displayName || sender?.full_name || "User",
      recipient_id: recipient._id.toString(),
      sender: formatUser(sender),
      recipient: formatUser(recipient),
      message: savedMessage.message,
      created_at: savedMessage.created_at,
      read_at: null,
    };

    conversation.last_message = message;
    conversation.last_message_at = savedMessage.created_at;
    await conversation.save();

    const io = req.app.get("io");
    io.to(`user:${recipient._id}`).emit("direct:message", messageData);
    io.to(`user:${req.user.id}`).emit("direct:message", messageData);

    let notificationSent = true;
    try {
      await createUserNotification(io, {
        recipient_id: recipient._id,
        type: "direct-message",
        title: `New message from ${messageData.sender_name}`.slice(0, 120),
        message: message.slice(0, 500),
        related_user: {
          id: sender._id.toString(),
          name: messageData.sender_name,
          talent: sender.chat_settings?.talent || "",
          bio: sender.chat_settings?.bio || "",
        },
      });
    } catch (notificationError) {
      notificationSent = false;
      console.error(
        "Direct message notification error:",
        notificationError.message
      );
    }

    return res.status(201).json({
      data: messageData,
      conversation: {
        id: conversation._id.toString(),
        user: formatUser(recipient),
        last_message: message,
        last_message_at: savedMessage.created_at,
        unread_count: 0,
      },
      notification_sent: notificationSent,
    });
  } catch (error) {
    console.error("Send direct message error:", error.message);
    return res.status(500).json({ error: "Could not send your message." });
  }
});

module.exports = router;
