const crypto = require("crypto");
const express = require("express");
const jwt = require("jsonwebtoken");
const LiveShow = require("../models/LiveShow");
const LiveShowComment = require("../models/LiveShowComment");
const LiveShowReaction = require("../models/LiveShowReaction");
const LiveShowVote = require("../models/LiveShowVote");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const { createLiveKitToken, isLiveKitConfigured } = require("../services/liveKit");
const { createUserNotification } = require("../services/userNotifications");

const router = express.Router();

function isConfiguredAdmin(email) {
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  return adminEmails.includes(email?.toLowerCase());
}

function formatLiveShow(show) {
  const host = show.host?._id ? show.host : null;

  return {
    id: show.public_id,
    title: show.title,
    description: show.description,
    status: show.status,
    host: {
      id: host?._id?.toString() || show.host?.toString(),
      name: host?.full_name || "ImpanoLink performer",
    },
    started_at: show.started_at,
    ended_at: show.ended_at,
    created_at: show.created_at,
    vote_count: show.vote_count,
    streaming_available: isLiveKitConfigured(),
  };
}

async function getReactionCounts(showId) {
  const results = await LiveShowReaction.aggregate([
    { $match: { show: showId } },
    { $group: { _id: "$emoji", count: { $sum: 1 } } },
  ]);

  return Object.fromEntries(
    results.map((reaction) => [reaction._id, reaction.count])
  );
}

function validatePublicId(publicId, res) {
  if (typeof publicId !== "string" || !/^[a-f0-9]{36}$/.test(publicId)) {
    res.status(404).json({ error: "Live show not found." });
    return false;
  }

  return true;
}

router.get("/", async (_req, res) => {
  try {
    const shows = await LiveShow.find({
      status: { $in: ["live", "scheduled"] },
    })
      .sort({ status: 1, started_at: -1, created_at: -1 })
      .limit(50)
      .populate("host", "full_name");

    return res.json({ shows: shows.map(formatLiveShow) });
  } catch (error) {
    console.error("List live shows error:", error.message);
    return res.status(500).json({ error: "Could not load live shows." });
  }
});

router.post("/:publicId/start", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      host: req.user.id,
    });

    if (!show) {
      return res.status(404).json({ error: "Live show not found." });
    }

    if (show.status !== "scheduled") {
      return res.status(409).json({
        error: "Only a scheduled show can be started.",
      });
    }

    if (await LiveShow.exists({ status: "live" })) {
      return res.status(409).json({
        error: "Another live show is already in progress.",
      });
    }

    if (!isLiveKitConfigured()) {
      return res.status(503).json({
        error:
          "Live video is not configured. Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET on the server.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "full_name email role chat_settings.talent"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    if (isConfiguredAdmin(user.email)) {
      return res.status(403).json({
        error: "Administrator accounts cannot host live shows.",
      });
    }

    const roomToken = await createLiveKitToken({
      identity: user._id.toString(),
      name: user.full_name,
      roomName: show.room_name,
      canPublish: true,
    });

    const startedShow = await LiveShow.findOneAndUpdate(
      { _id: show._id, status: "scheduled" },
      { $set: { status: "live", started_at: new Date(), ended_at: null } },
      { new: true }
    ).populate("host", "full_name");

    if (!startedShow) {
      return res.status(409).json({
        error: "This live show was already started or changed.",
      });
    }

    const socketToken = jwt.sign(
      {
        id: user._id.toString(),
        role: "live-host",
        live_show_id: show.public_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    req.app.get("io").to(`live:${show.public_id}`).emit("live:status", {
      id: show.public_id,
      status: "live",
      started_at: startedShow.started_at,
    });

    let notificationSent = true;
    try {
      await createUserNotification(req.app.get("io"), {
        recipient_id: user._id,
        type: "live-show-started",
        title: "Your Live Show has started",
        message: `${startedShow.title} is live now.`,
        show_id: startedShow.public_id,
      });
    } catch (notificationError) {
      notificationSent = false;
      console.error(
        "Live show started notification error:",
        notificationError.message
      );
    }

    return res.json({
      show: formatLiveShow(startedShow),
      livekit_url: process.env.LIVEKIT_URL,
      token: roomToken,
      socket_token: socketToken,
      notification_sent: notificationSent,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Another live show is already in progress.",
      });
    }
    console.error("Start live show error:", error.message);
    return res.status(500).json({ error: "Could not start the live show." });
  }
});

router.post("/:publicId/host-token", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      host: req.user.id,
      status: "live",
    });

    if (!show) {
      return res.status(404).json({
        error: "An active live show owned by you was not found.",
      });
    }

    if (!isLiveKitConfigured()) {
      return res.status(503).json({
        error:
          "Live video is not configured. Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET on the server.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "full_name email role chat_settings.talent"
    );
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    if (isConfiguredAdmin(user.email)) {
      return res.status(403).json({
        error: "Administrator accounts cannot host live shows.",
      });
    }

    const roomToken = await createLiveKitToken({
      identity: user._id.toString(),
      name: user.full_name,
      roomName: show.room_name,
      canPublish: true,
    });
    const socketToken = jwt.sign(
      {
        id: user._id.toString(),
        role: "live-host",
        live_show_id: show.public_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      show: formatLiveShow(show),
      livekit_url: process.env.LIVEKIT_URL,
      token: roomToken,
      socket_token: socketToken,
    });
  } catch (error) {
    console.error("Reconnect to live show error:", error.message);
    return res.status(500).json({ error: "Could not reconnect to the live show." });
  }
});

router.post("/:publicId/end", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const endedShow = await LiveShow.findOneAndUpdate(
      {
        public_id: req.params.publicId,
        host: req.user.id,
        status: "live",
      },
      { $set: { status: "ended", ended_at: new Date() } },
      { new: true }
    ).populate("host", "full_name");

    if (!endedShow) {
      const ownedShow = await LiveShow.exists({
        public_id: req.params.publicId,
        host: req.user.id,
      });

      if (!ownedShow) {
        return res.status(404).json({ error: "Live show not found." });
      }

      return res.status(409).json({ error: "This show is not live." });
    }

    req.app.get("io").to(`live:${endedShow.public_id}`).emit("live:status", {
      id: endedShow.public_id,
      status: "ended",
      ended_at: endedShow.ended_at,
    });

    return res.json({ show: formatLiveShow(endedShow) });
  } catch (error) {
    console.error("End live show error:", error.message);
    return res.status(500).json({ error: "Could not end the live show." });
  }
});

router.post("/:publicId/watch-token", async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      status: { $in: ["scheduled", "live"] },
    });

    if (!show) {
      return res.status(404).json({ error: "Live show not found." });
    }

    if (!isLiveKitConfigured()) {
      return res.status(503).json({
        error:
          "Live video is not configured. The show owner must configure LiveKit.",
      });
    }

    const identity = `viewer-${crypto.randomBytes(12).toString("hex")}`;
    const roomToken = await createLiveKitToken({
      identity,
      name: "ImpanoLink viewer",
      roomName: show.room_name,
      canPublish: false,
    });
    const socketToken = jwt.sign(
      {
        id: identity,
        role: "live-viewer",
        live_show_id: show.public_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      livekit_url: process.env.LIVEKIT_URL,
      token: roomToken,
      socket_token: socketToken,
    });
  } catch (error) {
    console.error("Create live viewer token error:", error.message);
    return res.status(500).json({ error: "Could not join the live show." });
  }
});

router.get("/:publicId/comments", async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({ public_id: req.params.publicId });
    if (!show) {
      return res.status(404).json({ error: "Live show not found." });
    }

    const comments = await LiveShowComment.find({ show: show._id })
      .sort({ created_at: -1 })
      .limit(100)
      .lean();

    return res.json({
      comments: comments.reverse().map((comment) => ({
        id: comment._id.toString(),
        name: comment.display_name,
        message: comment.message,
        created_at: comment.created_at,
      })),
    });
  } catch (error) {
    console.error("Load live comments error:", error.message);
    return res.status(500).json({ error: "Could not load live comments." });
  }
});

router.post("/:publicId/comments", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  const message =
    typeof req.body.message === "string" ? req.body.message.trim() : "";

  if (!message || message.length > 500) {
    return res.status(400).json({
      error: "A comment must contain between 1 and 500 characters.",
    });
  }

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      status: "live",
    });

    if (!show) {
      return res.status(409).json({ error: "This live show is not active." });
    }

    const user = await User.findById(req.user.id).select(
      "full_name chat_settings.displayName"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const comment = await LiveShowComment.create({
      show: show._id,
      user: user._id,
      display_name: user.chat_settings?.displayName || user.full_name,
      message,
    });
    const formattedComment = {
      id: comment._id.toString(),
      name: comment.display_name,
      message: comment.message,
      created_at: comment.created_at,
    };

    req.app
      .get("io")
      .to(`live:${show.public_id}`)
      .emit("live:comment", formattedComment);

    return res.status(201).json({ comment: formattedComment });
  } catch (error) {
    console.error("Create live comment error:", error.message);
    return res.status(500).json({ error: "Could not send your comment." });
  }
});

router.post("/:publicId/reactions", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  const allowedReactions = ["😂", "❤️", "👏", "🔥", "😍", "👍", "🎉", "💯"];
  const emoji = req.body.emoji;

  if (typeof emoji !== "string" || !allowedReactions.includes(emoji)) {
    return res.status(400).json({ error: "Choose a supported reaction." });
  }

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      status: "live",
    });

    if (!show) {
      return res.status(409).json({ error: "This live show is not active." });
    }

    await LiveShowReaction.findOneAndUpdate(
      { show: show._id, user: req.user.id },
      { $set: { emoji } },
      { new: true, upsert: true, runValidators: true }
    );

    const reactionCounts = await getReactionCounts(show._id);
    const update = { id: show.public_id, reaction_counts: reactionCounts };
    const user = await User.findById(req.user.id).select(
    "full_name chat_settings.displayName"
    );
    const reaction = {
    id: crypto.randomBytes(12).toString("hex"),
    emoji,
    name: user?.chat_settings?.displayName || user?.full_name || "Viewer",
    };
    req.app.get("io").to(`live:${show.public_id}`).emit("live:reactions", update);
    req.app
    .get("io")
    .to(`live:${show.public_id}`)
    .emit("live:reaction", { id: show.public_id, reaction });

    return res.json({ ...update, reaction });
  } catch (error) {
    console.error("Update live reaction error:", error.message);
    return res.status(500).json({ error: "Could not save your reaction." });
  }
});

router.get("/:publicId/votes/me", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({ public_id: req.params.publicId });
    if (!show) {
      return res.status(404).json({ error: "Live show not found." });
    }

    const vote = await LiveShowVote.exists({
      show: show._id,
      user: req.user.id,
    });

    return res.json({ voted: Boolean(vote) });
  } catch (error) {
    console.error("Get live vote status error:", error.message);
    return res.status(500).json({ error: "Could not load your vote status." });
  }
});

router.post("/:publicId/votes", authenticateToken, async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
      status: "live",
    });

    if (!show) {
      return res.status(409).json({ error: "This live show is not active." });
    }

    await LiveShowVote.create({ show: show._id, user: req.user.id });
    const updatedShow = await LiveShow.findByIdAndUpdate(
      show._id,
      { $inc: { vote_count: 1 } },
      { new: true }
    );

    if (!updatedShow) {
      return res.status(404).json({ error: "Live show not found." });
    }

    const update = {
      id: show.public_id,
      vote_count: updatedShow.vote_count,
    };
    req.app.get("io").to(`live:${show.public_id}`).emit("live:vote-count", update);

    return res.json(update);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "You have already voted for this live show.",
      });
    }

    console.error("Vote for live show error:", error.message);
    return res.status(500).json({ error: "Could not save your vote." });
  }
});

router.get("/:publicId", async (req, res) => {
  if (!validatePublicId(req.params.publicId, res)) return;

  try {
    const show = await LiveShow.findOne({
      public_id: req.params.publicId,
    }).populate("host", "full_name");

    if (!show) {
      return res.status(404).json({ error: "Live show not found." });
    }

    return res.json({
      show: formatLiveShow(show),
      reaction_counts: await getReactionCounts(show._id),
    });
  } catch (error) {
    console.error("Get live show error:", error.message);
    return res.status(500).json({ error: "Could not load this live show." });
  }
});

module.exports = router;
