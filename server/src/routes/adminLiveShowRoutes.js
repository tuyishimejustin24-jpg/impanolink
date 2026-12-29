const express = require("express");
const crypto = require("crypto");
const LiveShow = require("../models/LiveShow");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");
const requireConfiguredAdmin = require("../middleware/requireConfiguredAdmin");
const { createUserNotification } = require("../services/userNotifications");

const router = express.Router();

router.get(
  "/access",
  authenticateToken,
  requireConfiguredAdmin,
  (_req, res) => res.json({ is_admin: true })
);

router.get(
  "/talents",
  authenticateToken,
  requireConfiguredAdmin,
  async (_req, res) => {
    try {
      const talents = await User.find({
        role: "talent",
      })
        .sort({ full_name: 1 })
        .select("_id full_name email chat_settings.talent chat_settings.bio");

      return res.json({
        talents: talents.map((user) => ({
          id: user._id.toString(),
          name: user.full_name,
          email: user.email,
          talent: user.chat_settings?.talent || "",
          bio: user.chat_settings?.bio || "",
        })),
      });
    } catch (error) {
      console.error("List live show talents error:", error.message);
      return res.status(500).json({ error: "Could not load performers." });
    }
  }
);

router.get(
  "/",
  authenticateToken,
  requireConfiguredAdmin,
  async (_req, res) => {
    try {
      const shows = await LiveShow.find({})
        .sort({ status: 1, created_at: -1 })
        .populate("host", "full_name email")
        .populate("assigned_by", "full_name email");

      return res.json({
        shows: shows.map((show) => ({
          id: show.public_id,
          title: show.title,
          description: show.description,
          status: show.status,
          host: show.host
            ? {
                id: show.host._id.toString(),
                name: show.host.full_name,
                email: show.host.email,
              }
            : null,
          started_at: show.started_at,
          ended_at: show.ended_at,
          created_at: show.created_at,
          vote_count: show.vote_count,
        })),
      });
    } catch (error) {
      console.error("List admin live shows error:", error.message);
      return res.status(500).json({ error: "Could not load live shows." });
    }
  }
);

router.post(
  "/",
  authenticateToken,
  requireConfiguredAdmin,
  async (req, res) => {
    const title =
      typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description =
      typeof req.body.description === "string"
        ? req.body.description.trim()
        : "";
    const hostId =
      typeof req.body.host_id === "string" ? req.body.host_id.trim() : "";

    if (!title || title.length > 100) {
      return res.status(400).json({
        error: "Enter a show title between 1 and 100 characters.",
      });
    }
    if (description.length > 1000) {
      return res.status(400).json({
        error: "The description cannot exceed 1000 characters.",
      });
    }

    try {
      const talent = await User.findOne({
        _id: hostId,
        role: "talent",
      }).select("_id full_name email");

      if (!talent) {
        return res.status(400).json({
          error: "Select a registered talent with a completed talent profile.",
        });
      }

      const publicId = crypto.randomBytes(18).toString("hex");
      const show = await LiveShow.create({
        public_id: publicId,
        room_name: `impanolink-live-${publicId}`,
        title,
        description,
        host: talent._id,
        assigned_by: req.user.id,
        status: "scheduled",
      });
      let notificationSent = true;
      try {
        await createUserNotification(req.app.get("io"), {
          recipient_id: talent._id,
          type: "live-show-scheduled",
          title: "You have been selected for a Live Show",
          message: `${title} is scheduled for you. Open Live Show to prepare.`,
          show_id: show.public_id,
        });
      } catch (notificationError) {
        notificationSent = false;
        console.error(
          "Scheduled live show notification error:",
          notificationError.message
        );
      }

      return res.status(201).json({
        show: {
          id: show.public_id,
          title: show.title,
          description: show.description,
          status: show.status,
          host: {
            id: talent._id.toString(),
            name: talent.full_name,
            email: talent.email,
          },
          started_at: show.started_at,
          ended_at: show.ended_at,
          created_at: show.created_at,
          vote_count: show.vote_count,
        },
        notification_sent: notificationSent,
      });
    } catch (error) {
      console.error("Schedule live show error:", error.message);
      return res.status(500).json({ error: "Could not schedule the live show." });
    }
  }
);

router.delete(
  "/:publicId",
  authenticateToken,
  requireConfiguredAdmin,
  async (req, res) => {
    if (
      typeof req.params.publicId !== "string" ||
      !/^[a-f0-9]{36}$/.test(req.params.publicId)
    ) {
      return res.status(404).json({ error: "Live show not found." });
    }

    try {
      const show = await LiveShow.findOneAndDelete({
        public_id: req.params.publicId,
        status: "scheduled",
      });

      if (!show) {
        return res.status(409).json({
          error: "Only a scheduled show that has not started can be canceled.",
        });
      }

      return res.json({ id: show.public_id });
    } catch (error) {
      console.error("Cancel live show error:", error.message);
      return res.status(500).json({ error: "Could not cancel the live show." });
    }
  }
);

module.exports = router;
