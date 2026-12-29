const express = require("express");
const mongoose = require("mongoose");
const Group = require("../models/Group");
const GroupCall = require("../models/GroupCall");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const { createLiveKitToken, isLiveKitConfigured } = require("../services/liveKit");

const router = express.Router();
const userFields = "full_name chat_settings.displayName";

function formatCall(call) {
  const starter = call.started_by;

  return {
    id: call._id.toString(),
    group_id: call.group_id.toString(),
    media_type: call.media_type,
    status: call.status,
    started_at: call.started_at,
    started_by: {
      id: starter?._id?.toString() || starter?.toString(),
      name:
        starter?.chat_settings?.displayName ||
        starter?.full_name ||
        "Group member",
    },
  };
}

async function findGroupForMember(groupId, userId) {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return { error: { status: 400, message: "Invalid group ID." } };
  }

  const group = await Group.findOne({
    _id: groupId,
    members: userId,
  }).select("_id");

  return group
    ? { group }
    : { error: { status: 404, message: "Group not found or access denied." } };
}

async function createCallToken(call, user) {
  return {
    call: formatCall(call),
    livekit_url: process.env.LIVEKIT_URL,
    token: await createLiveKitToken({
      identity: user._id.toString(),
      name: user.chat_settings?.displayName || user.full_name,
      roomName: call.room_name,
      canPublish: true,
    }),
  };
}

router.get(
  "/:groupId/calls/active",
  authenticateToken,
  async (req, res) => {
    try {
      const membership = await findGroupForMember(
        req.params.groupId,
        req.user.id
      );
      if (membership.error) {
        return res
          .status(membership.error.status)
          .json({ error: membership.error.message });
      }

      const call = await GroupCall.findOne({
        group_id: membership.group._id,
        status: "active",
      }).populate("started_by", userFields);

      return res.json({ call: call ? formatCall(call) : null });
    } catch (error) {
      console.error("Get active group call error:", error.message);
      return res.status(500).json({ error: "Could not load the group call." });
    }
  }
);

router.post("/:groupId/calls", authenticateToken, async (req, res) => {
  const mediaType = req.body?.media_type;
  if (!["voice", "video"].includes(mediaType)) {
    return res.status(400).json({ error: "Choose a voice or video call." });
  }
  if (!isLiveKitConfigured()) {
    return res.status(503).json({
      error: "Voice and video calls are not configured on the server.",
    });
  }

  try {
    const membership = await findGroupForMember(
      req.params.groupId,
      req.user.id
    );
    if (membership.error) {
      return res
        .status(membership.error.status)
        .json({ error: membership.error.message });
    }

    const user = await User.findById(req.user.id).select(userFields);
    if (!user) {
      return res.status(401).json({ error: "Please log in again." });
    }

    let call = await GroupCall.findOne({
      group_id: membership.group._id,
      status: "active",
    }).populate("started_by", userFields);

    if (call) {
      return res.json({ ...(await createCallToken(call, user)), already_active: true });
    }

    const callId = new mongoose.Types.ObjectId();
    const newCall = {
      _id: callId,
      group_id: membership.group._id,
      room_name: `impanolink-group-call-${callId.toString()}`,
      started_by: user._id,
      media_type: mediaType,
      status: "active",
    };
    const token = await createLiveKitToken({
      identity: user._id.toString(),
      name: user.chat_settings?.displayName || user.full_name,
      roomName: newCall.room_name,
      canPublish: true,
    });

    try {
      call = await GroupCall.create(newCall);
    } catch (error) {
      if (error.code !== 11000) throw error;

      call = await GroupCall.findOne({
        group_id: membership.group._id,
        status: "active",
      }).populate("started_by", userFields);
      if (!call) throw error;

      return res.json({
        ...(await createCallToken(call, user)),
        already_active: true,
      });
    }

    await call.populate("started_by", userFields);
    const callData = formatCall(call);
    req.app.get("io").to(`group:${membership.group._id}`).emit("group:call", {
      group_id: membership.group._id.toString(),
      status: "active",
      call: callData,
    });

    return res.status(201).json({
      call: callData,
      livekit_url: process.env.LIVEKIT_URL,
      token,
      already_active: false,
    });
  } catch (error) {
    console.error("Start group call error:", error.message);
    return res.status(500).json({ error: "Could not start the group call." });
  }
});

router.post(
  "/:groupId/calls/:callId/token",
  authenticateToken,
  async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.callId)) {
      return res.status(400).json({ error: "Invalid call ID." });
    }
    if (!isLiveKitConfigured()) {
      return res.status(503).json({
        error: "Voice and video calls are not configured on the server.",
      });
    }

    try {
      const membership = await findGroupForMember(
        req.params.groupId,
        req.user.id
      );
      if (membership.error) {
        return res
          .status(membership.error.status)
          .json({ error: membership.error.message });
      }

      const call = await GroupCall.findOne({
        _id: req.params.callId,
        group_id: membership.group._id,
        status: "active",
      }).populate("started_by", userFields);
      if (!call) {
        return res.status(404).json({ error: "This group call has ended." });
      }

      const user = await User.findById(req.user.id).select(userFields);
      if (!user) {
        return res.status(401).json({ error: "Please log in again." });
      }

      return res.json(await createCallToken(call, user));
    } catch (error) {
      console.error("Join group call error:", error.message);
      return res.status(500).json({ error: "Could not join the group call." });
    }
  }
);

router.post(
  "/:groupId/calls/:callId/end",
  authenticateToken,
  async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.callId)) {
      return res.status(400).json({ error: "Invalid call ID." });
    }

    try {
      const membership = await findGroupForMember(
        req.params.groupId,
        req.user.id
      );
      if (membership.error) {
        return res
          .status(membership.error.status)
          .json({ error: membership.error.message });
      }

      const call = await GroupCall.findOneAndUpdate(
        {
          _id: req.params.callId,
          group_id: membership.group._id,
          status: "active",
        },
        { $set: { status: "ended", ended_at: new Date() } },
        { new: true }
      ).populate("started_by", userFields);

      if (!call) {
        return res.status(404).json({ error: "This group call has ended." });
      }

      const callData = formatCall(call);
      req.app.get("io").to(`group:${membership.group._id}`).emit("group:call", {
        group_id: membership.group._id.toString(),
        status: "ended",
        call: callData,
      });

      return res.json({ call: callData });
    } catch (error) {
      console.error("End group call error:", error.message);
      return res.status(500).json({ error: "Could not end the group call." });
    }
  }
);

module.exports = router;
