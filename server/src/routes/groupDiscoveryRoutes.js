const express = require("express");
const mongoose = require("mongoose");
const Group = require("../models/Group");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const { createUserNotification } = require("../services/userNotifications");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function formatGroup(group) {
  return {
    id: group._id.toString(),
    name: group.name,
    created_by: group.created_by.toString(),
    member_count: group.members.length,
  };
}

function createGroupDiscoveryRoutes(io) {
  const router = express.Router();

  router.get("/discover", authenticateToken, async (req, res) => {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    if (search.length > 100) {
      return res.status(400).json({ error: "Group search is too long." });
    }

    try {
      const filter = {
        discoverable: { $ne: false },
        members: { $ne: req.user.id },
      };
      if (search) filter.name = { $regex: escapeRegExp(search), $options: "i" };

      const groups = await Group.find(filter)
        .select("name created_by members join_requests")
        .sort({ created_at: -1 })
        .limit(40)
        .lean();

      return res.json({
        groups: groups.map((group) => ({
          id: group._id.toString(),
          name: group.name,
          member_count: group.members.length,
          request_pending: (group.join_requests || []).some(
            (request) => request.user_id.toString() === req.user.id
          ),
        })),
      });
    } catch (error) {
      console.error("Discover groups error:", error.message);
      return res.status(500).json({ error: "Could not search groups." });
    }
  });

  router.get("/users/search", authenticateToken, async (req, res) => {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    if (search.length < 2 || search.length > 100) {
      return res.status(400).json({
        error: "Enter at least 2 characters to search for a member.",
      });
    }

    try {
      const pattern = new RegExp(escapeRegExp(search), "i");
      const users = await User.find({
        _id: { $ne: req.user.id },
        $or: [
          { full_name: pattern },
          { "chat_settings.displayName": pattern },
        ],
      })
        .select("full_name chat_settings.displayName chat_settings.talent chat_settings.privacy")
        .sort({ full_name: 1 })
        .limit(20)
        .lean();

      return res.json({
        users: users.map((user) => {
          const canSeeProfile = user.chat_settings?.privacy !== "Nobody";
          return {
            id: user._id.toString(),
            name: user.chat_settings?.displayName || user.full_name,
            ...(canSeeProfile
              ? { talent: user.chat_settings?.talent || "" }
              : {}),
          };
        }),
      });
    } catch (error) {
      console.error("Search group members error:", error.message);
      return res.status(500).json({ error: "Could not search for members." });
    }
  });

  async function requestGroupMembership(group, userId) {
    if (group.members.some((memberId) => memberId.toString() === userId)) {
      return { already_member: true, request_pending: false };
    }

    const existingRequest = (group.join_requests || []).find(
      (request) => request.user_id.toString() === userId
    );
    if (existingRequest) {
      return { already_member: false, request_pending: true };
    }

    const result = await Group.updateOne(
      {
        _id: group._id,
        members: { $ne: userId },
        "join_requests.user_id": { $ne: userId },
      },
      {
        $push: {
          join_requests: { user_id: userId, requested_at: new Date() },
        },
      }
    );

    if (!result.modifiedCount) {
      const refreshedGroup = await Group.findById(group._id).select(
        "members join_requests"
      );
      if (
        refreshedGroup?.members.some(
          (memberId) => memberId.toString() === userId
        )
      ) {
        return { already_member: true, request_pending: false };
      }
      if (
        refreshedGroup?.join_requests.some(
          (request) => request.user_id.toString() === userId
        )
      ) {
        return { already_member: false, request_pending: true };
      }
      throw new Error("The join request could not be saved.");
    }

    const requester = await User.findById(userId).select(
      "full_name chat_settings.displayName"
    );
    const summary = formatGroup(group);
    for (const memberId of group.members) {
      io.to(`user:${memberId}`).emit("group:join-request:new", {
        group: summary,
        requester: {
          id: userId,
          name: requester?.chat_settings?.displayName || requester?.full_name || "A user",
        },
      });
    }

    const notificationResults = await Promise.allSettled(
      group.members.map((memberId) =>
        createUserNotification(io, {
          recipient_id: memberId,
          type: "group-join-request",
          title: "Group join request",
          message: `${requester?.chat_settings?.displayName || requester?.full_name || "A user"} requested to join ${group.name}.`,
          group_id: group._id.toString(),
          related_user: { id: userId },
        })
      )
    );
    const notificationErrors = notificationResults.filter(
      (result) => result.status === "rejected"
    );
    notificationErrors.forEach((result) => {
      console.error(
        "Could not notify a group member of a join request:",
        result.reason?.message || result.reason
      );
    });

    return {
      already_member: false,
      request_pending: true,
      notifications_sent: notificationErrors.length === 0,
    };
  }

  router.post("/:groupId/join-requests", authenticateToken, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.groupId)) {
      return res.status(400).json({ error: "Invalid group ID." });
    }

    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        discoverable: { $ne: false },
      }).select("name created_by members join_requests");

      if (!group) {
        return res.status(404).json({ error: "Group not found." });
      }

      const result = await requestGroupMembership(group, req.user.id);
      if (result.already_member) {
        return res.status(409).json({ error: "You are already in this group." });
      }
      return res.status(202).json({
        request_pending: result.request_pending,
        notifications_sent: result.notifications_sent,
        group: formatGroup(group),
      });
    } catch (error) {
      console.error("Request group membership error:", error.message);
      return res.status(500).json({ error: "Could not request to join this group." });
    }
  });

  router.get("/:groupId/join-requests", authenticateToken, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.groupId)) {
      return res.status(400).json({ error: "Invalid group ID." });
    }

    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        members: req.user.id,
      }).populate(
        "join_requests.user_id",
        "full_name chat_settings.displayName chat_settings.talent chat_settings.privacy"
      );

      if (!group) {
        return res.status(404).json({ error: "Group not found or you are not a member." });
      }

      return res.json({
        requests: group.join_requests.map((request) => ({
          id: request._id.toString(),
          user: {
            id: request.user_id._id.toString(),
            name:
              request.user_id.chat_settings?.displayName ||
              request.user_id.full_name,
            ...(request.user_id.chat_settings?.privacy !== "Nobody"
              ? { talent: request.user_id.chat_settings?.talent || "" }
              : {}),
          },
          requested_at: request.requested_at,
        })),
      });
    } catch (error) {
      console.error("Load group join requests error:", error.message);
      return res.status(500).json({ error: "Could not load join requests." });
    }
  });

  router.patch(
    "/:groupId/join-requests/:requestId",
    authenticateToken,
    async (req, res) => {
      const { groupId, requestId } = req.params;
      const decision = req.body.decision;

      if (
        !mongoose.Types.ObjectId.isValid(groupId) ||
        !mongoose.Types.ObjectId.isValid(requestId)
      ) {
        return res.status(400).json({ error: "Invalid group join request." });
      }
      if (!["approve", "reject"].includes(decision)) {
        return res.status(400).json({ error: "Choose approve or reject." });
      }

      try {
        const group = await Group.findOne({
          _id: groupId,
          members: req.user.id,
          "join_requests._id": requestId,
        }).select("name created_by members join_requests");

        if (!group) {
          return res.status(404).json({
            error: "Join request not found or you are not a group member.",
          });
        }

        const request = group.join_requests.id(requestId);
        const requesterId = request.user_id.toString();
        const update =
          decision === "approve"
            ? {
                $addToSet: { members: request.user_id },
                $pull: { join_requests: { _id: requestId } },
              }
            : { $pull: { join_requests: { _id: requestId } } };

        const updatedGroup = await Group.findOneAndUpdate(
          {
            _id: groupId,
            members: req.user.id,
            "join_requests._id": requestId,
          },
          update,
          { new: true }
        );

        if (!updatedGroup) {
          return res.status(409).json({ error: "This request was already handled." });
        }

        const groupSummary = formatGroup(updatedGroup);
        if (decision === "approve") {
          io.to(`group:${groupId}`).emit("group:members:updated", groupSummary);
        }
        io.to(`group:${groupId}`).emit("group:join-request:updated", {
          group_id: groupId,
        });
        io.to(`user:${requesterId}`).emit("group:join-request:decision", {
          decision,
          group: groupSummary,
        });
        const notificationType =
          decision === "approve"
            ? "group-join-approved"
            : "group-join-rejected";
        const notificationResult = await Promise.allSettled([
          createUserNotification(io, {
            recipient_id: requesterId,
            type: notificationType,
            title:
              decision === "approve"
                ? "Group request approved"
                : "Group request declined",
            message:
              decision === "approve"
                ? `Your request to join ${group.name} was approved.`
                : `Your request to join ${group.name} was declined.`,
            group_id: groupId,
            related_user: { id: req.user.id },
          }),
        ]);
        const notificationSent =
          notificationResult[0].status === "fulfilled";
        if (!notificationSent) {
          console.error(
            "Could not notify the user of a group join decision:",
            notificationResult[0].reason?.message || notificationResult[0].reason
          );
        }

        return res.json({
          decision,
          group: groupSummary,
          notification_sent: notificationSent,
        });
      } catch (error) {
        console.error("Decide group join request error:", error.message);
        return res.status(500).json({ error: "Could not update this join request." });
      }
    }
  );

  router.post("/join", authenticateToken, async (req, res) => {
    const inviteCode =
      typeof req.body.invite_code === "string" ? req.body.invite_code.trim() : "";
    if (!inviteCode || inviteCode.length > 128) {
      return res.status(400).json({ error: "Invalid group invite." });
    }

    try {
      const group = await Group.findOne({
        invite_code: inviteCode,
        discoverable: { $ne: false },
      }).select("name created_by members join_requests");

      if (!group) {
        return res.status(404).json({ error: "This group invite is invalid or expired." });
      }

      const result = await requestGroupMembership(group, req.user.id);
      if (result.already_member) {
        return res.json({
          already_member: true,
          group: formatGroup(group),
        });
      }
      return res.status(202).json({
        request_pending: result.request_pending,
        notifications_sent: result.notifications_sent,
        group: formatGroup(group),
      });
    } catch (error) {
      console.error("Join group request error:", error.message);
      return res.status(500).json({ error: "Could not request to join this group." });
    }
  });

  return router;
}

module.exports = createGroupDiscoveryRoutes;
