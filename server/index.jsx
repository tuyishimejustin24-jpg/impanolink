require("dotenv").config();

const http = require("http");
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const User = require("./src/models/User");
const Message = require("./src/models/Message");
const Group = require("./src/models/Group");
const GroupMessage = require("./src/models/GroupMessage");
const LiveShow = require("./src/models/LiveShow");
const verificationRoutes = require("./src/routes/verificationRoutes");
const passwordRoutes = require("./src/routes/passwordRoutes");
const liveShowRoutes = require("./src/routes/liveShowRoutes");
const adminLiveShowRoutes = require("./src/routes/adminLiveShowRoutes");
const directMessageRoutes = require("./src/routes/directMessageRoutes");
const notificationRoutes = require("./src/routes/notificationRoutes");
const contactRoutes = require("./src/routes/contactRoutes");
const aiRoutes = require("./src/routes/aiRoutes");
const adminContactMessageRoutes = require("./src/routes/adminContactMessageRoutes");
const groupCallRoutes = require("./src/routes/groupCallRoutes");
const groupDiscoveryRoutes = require("./src/routes/groupDiscoveryRoutes");
const statusRoutes = require("./src/routes/statusRoutes");
const { createUserNotification } = require("./src/services/userNotifications");
const categoryRoutes = require("./src/routes/categoryRoutes");
const imageRoutes = require("./src/routes/imageRoutes");
const likeRoutes = require("./src/routes/likeRoutes");
const { cleanupExpiredStatuses } = require("./src/services/statusCleanup");
const authenticateToken = require("./src/middleware/authMiddleware");
const errorMiddleware = require("./src/middleware/errorMiddleware");


const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,http://localhost:5174,http://localhost:5175,https://impanolink-b79x.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
allowedOrigins.push("https://localhost");

function formatReactions(reactions, currentUserId) {
  const grouped = new Map();

  for (const reaction of reactions || []) {
    const emoji = grouped.get(reaction.emoji) || new Set();
    emoji.add(reaction.user_id.toString());
    grouped.set(reaction.emoji, emoji);
  }

  return Array.from(grouped, ([emoji, users]) => ({
    emoji,
    count: users.size,
    reacted: users.has(currentUserId),
  }));
}

async function emitLiveViewerCount(publicId) {
  const room = `live:${publicId}`;
  const sockets = await io.in(room).fetchSockets();
  const viewerCount = sockets.filter(
    (socket) => socket.data.user.role !== "live-host"
  ).length;

  io.to(room).emit("live:viewers", { id: publicId, count: viewerCount });
}

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}


app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (typeof token !== "string" || !token) {
    return next(new Error("Authentication required."));
  }

  try {
    socket.data.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return next(new Error("Your session is invalid or expired."));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.user.id;
  socket.join(`user:${userId}`);

  socket.on("live:join", async (publicId, acknowledge) => {
    try {
      if (
        typeof publicId !== "string" ||
        !/^[a-f0-9]{36}$/.test(publicId)
      ) {
        acknowledge?.({ error: "Invalid live show link." });
        return;
      }

      const user = socket.data.user;
      if (
        ["live-viewer", "live-host"].includes(user.role) &&
        user.live_show_id !== publicId
      ) {
        acknowledge?.({ error: "This connection cannot join that live show." });
        return;
      }

      const show = await LiveShow.exists({
        public_id: publicId,
        status: { $in: ["scheduled", "live"] },
      });

      if (!show) {
        acknowledge?.({ error: "This live show is no longer available." });
        return;
      }

      await socket.join(`live:${publicId}`);
      await emitLiveViewerCount(publicId);
      const viewers = await io.in(`live:${publicId}`).fetchSockets();
      const viewerCount = viewers.filter(
        (roomSocket) => roomSocket.data.user.role !== "live-host"
      ).length;

      acknowledge?.({ ok: true, viewer_count: viewerCount });
    } catch (error) {
      console.error("Live show socket join error:", error.message);
      acknowledge?.({ error: "Could not join the live show connection." });
    }
  });

  socket.on("live:leave", async (publicId) => {
    if (typeof publicId !== "string") return;

    await socket.leave(`live:${publicId}`);
    await emitLiveViewerCount(publicId);
  });

  socket.on("group:join", async (groupId, acknowledge) => {
    try {
      if (
        typeof groupId !== "string" ||
        !mongoose.Types.ObjectId.isValid(groupId)
      ) {
        acknowledge?.({ error: "Invalid group ID." });
        return;
      }

      const membership = await Group.exists({
        _id: groupId,
        members: socket.data.user.id,
      });

      if (!membership) {
        acknowledge?.({ error: "You are not a member of this group." });
        return;
      }

      const user = await User.findById(userId).select(
        "chat_settings.onlineStatus"
      );
      socket.data.onlineStatus =
        user?.chat_settings?.onlineStatus !== false;

      const room = `group:${groupId}`;
      await socket.join(room);
      const roomSockets = await io.in(room).fetchSockets();
      const onlineUserIds = [
        ...new Set(
          roomSockets
            .filter((roomSocket) => roomSocket.data.onlineStatus !== false)
            .map((roomSocket) => roomSocket.data.user.id)
        ),
      ];

      if (socket.data.onlineStatus) {
        socket.to(room).emit("group:presence", {
          user_id: userId,
          online: true,
        });
      }

      acknowledge?.({ ok: true, online_user_ids: onlineUserIds });
    } catch (error) {
      console.error("Group socket join error:", error.message);
      acknowledge?.({ error: "Could not join the group connection." });
    }
  });

  socket.on("group:leave", async (groupId) => {
    if (typeof groupId !== "string") return;

    const room = `group:${groupId}`;
    await socket.leave(room);
    if (socket.data.onlineStatus === false) return;

    const roomSockets = await io.in(room).fetchSockets();
    const anotherVisibleSession = roomSockets.some(
      (roomSocket) =>
        roomSocket.data.user.id === userId &&
        roomSocket.data.onlineStatus !== false
    );

    if (!anotherVisibleSession) {
      io.to(room).emit("group:presence", {
        user_id: userId,
        online: false,
      });
    }
  });

  socket.on("disconnecting", () => {
    socket.data.groupRooms = [...socket.rooms].filter((room) =>
      room.startsWith("group:")
    );
    socket.data.liveRooms = [...socket.rooms].filter((room) =>
      room.startsWith("live:")
    );
  });

  socket.on("disconnect", async () => {
    for (const room of socket.data.liveRooms || []) {
      const publicId = room.slice("live:".length);
      await emitLiveViewerCount(publicId);
    }

    if (socket.data.onlineStatus === false) return;

    for (const room of socket.data.groupRooms || []) {
      const roomSockets = await io.in(room).fetchSockets();
      const anotherVisibleSession = roomSockets.some(
        (roomSocket) =>
          roomSocket.data.user.id === userId &&
          roomSocket.data.onlineStatus !== false
      );

      if (!anotherVisibleSession) {
        io.to(room).emit("group:presence", {
          user_id: userId,
          online: false,
        });
      }
    }
  });
});


app.use(express.json({ limit: "32kb" }));
app.use("/api/password", passwordRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/live-shows", liveShowRoutes);
app.use("/api/admin/live-shows", adminLiveShowRoutes);
app.use("/api/chat/direct", directMessageRoutes);
app.use("/api/chat/groups", groupCallRoutes);
app.use("/api/chat/groups", groupDiscoveryRoutes(io));
app.use("/api/status", statusRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin/contact-messages", adminContactMessageRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/images", imageRoutes);
app.use("/api", likeRoutes);


app.get("/", (req, res) => {
  res.send("Welcome to ImpanoLink API!");
});


app.get("/api/health", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: "error",
        message: "MongoDB is not connected.",
      });
    }

    res.json({
      status: "success",
      message: "ImpanoLink backend and MongoDB are working!",
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Database connection failed.",
    });
  }
 });
app.post("/api/auth/register", async (req, res) => {
    const { full_name, email, password, role } = req.body;

  if (
    typeof full_name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof role !== "string"
  ) {
    return res.status(400).json({
      error: "Please provide all required fields.",
    });
  }

  const name = full_name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!name || name.length > 100) {
    return res.status(400).json({
      error: "Name must contain between 1 and 100 characters.",
    });
  }

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({
      error: "Please enter a valid email address.",
    });
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({
      error: "Password must contain between 8 and 72 characters.",
    });
  }

  if (!["talent", "employer"].includes(role)) {
    return res.status(400).json({
      error: "Role must be talent or employer.",
    });
  }

  try {
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      full_name: name,
      email: normalizedEmail,
      password_hash: passwordHash,
      role,
    });

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "Account created successfully!",
      user: {
        id: user._id.toString(),
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      error: "Could not create your account. Please try again.",
    });
  }
});
// // LOGIN
app.post("/api/auth/login", async (req, res) => {
const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Please enter your email and password.",
    });
  }

  try {
    const userRecord = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (
      !userRecord ||
      !(await bcrypt.compare(password, userRecord.password_hash))
    ) {
      return res.status(401).json({
        error: "Incorrect email or password.",
      });
    }

    const token = jwt.sign(
      { id: userRecord._id.toString(), role: userRecord.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const user = {
      id: userRecord._id.toString(),
      full_name: userRecord.full_name,
      email: userRecord.email,
      role: userRecord.role,
      created_at: userRecord.created_at,
    };

    return res.json({
      message: "Login successful!",
      user,
      token,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      error: "Could not log in. Please try again.",
    });
  }
});



app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const userRecord = await User.findById(req.user.id).select(
      "full_name email role created_at chat_settings"
    );

    if (!userRecord) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    const user = {
      id: userRecord._id.toString(),
      full_name: userRecord.full_name,
      email: userRecord.email,
      role: userRecord.role,
      created_at: userRecord.created_at,
      chat_settings: userRecord.chat_settings,
    };

    return res.json({ user });
  } catch (error) {
    console.error("Profile error:", error.message);

    return res.status(500).json({
      error: "Could not load your profile.",
    });
  }
});

app.patch("/api/auth/me/settings", authenticateToken, async (req, res) => {
  const settings = req.body || {};
  const stringFields = {
    displayName: 100,
    talent: 100,
    bio: 500,
    language: 40,
    privacy: 40,
  };
  const allowedLanguages = ["Kinyarwanda", "English", "French"];
  const allowedPrivacy = ["Everyone", "Group members", "Nobody"];
  const updates = {};

  for (const [field, maxLength] of Object.entries(stringFields)) {
    if (!Object.prototype.hasOwnProperty.call(settings, field)) continue;
    if (
      typeof settings[field] !== "string" ||
      settings[field].length > maxLength
    ) {
      return res.status(400).json({ error: `Invalid ${field} setting.` });
    }

    const value = settings[field].trim();
    if (field === "language" && !allowedLanguages.includes(value)) {
      return res.status(400).json({ error: "Unsupported language." });
    }
    if (field === "privacy" && !allowedPrivacy.includes(value)) {
      return res.status(400).json({ error: "Unsupported privacy setting." });
    }

    updates[`chat_settings.${field}`] = value;
  }

  for (const field of [
    "notifications",
    "sounds",
    "enterToSend",
    "onlineStatus",
  ]) {
    if (!Object.prototype.hasOwnProperty.call(settings, field)) continue;
    if (typeof settings[field] !== "boolean") {
      return res.status(400).json({ error: `Invalid ${field} setting.` });
    }
    updates[`chat_settings.${field}`] = settings[field];
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "No valid settings were provided." });
  }

  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("chat_settings");

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    if (Object.prototype.hasOwnProperty.call(settings, "onlineStatus")) {
      const visible = settings.onlineStatus;
      const sockets = await io.in(`user:${req.user.id}`).fetchSockets();
      const groupRooms = new Set();

      for (const socket of sockets) {
        socket.data.onlineStatus = visible;
        for (const room of socket.rooms) {
          if (room.startsWith("group:")) groupRooms.add(room);
        }
      }

      for (const room of groupRooms) {
        io.to(room).emit("group:presence", {
          user_id: req.user.id,
          online: visible,
        });
      }
    }

    return res.json({ settings: user.chat_settings });
  } catch (error) {
    console.error("Update chat settings error:", error.message);
    return res.status(500).json({ error: "Could not save your settings." });
  }
});


app.post("/api/messages", async (req, res) => {
  const { name, email, subject, message } = req.body;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !subject.trim() ||
    !message.trim()
  ) {
    return res.status(400).json({
      error: "Please fill in all fields.",
    }); 
  }


  if (!emailPattern.test(email.trim())) {
    return res.status(400).json({
      error: "Please enter a valid email address.",
    });
  }

  
  try {
    const savedMessage = await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      message: "Your message was received successfully!",
      data: {
        id: savedMessage._id.toString(),
        created_at: savedMessage.created_at,
      },
    });
  } catch (error) {
    console.error("Could not save message:", error.message);

    return res.status(500).json({
      error: "Could not save your message. Please try again.",
    });
  }
});

/* =========================
   IMPANOLINK GROUP CHAT API
========================= */

// 1. Get groups for the logged-in user

app.get("/api/chat/groups", authenticateToken, async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user.id,
    }).sort({ created_at: -1 });

    const formattedGroups = groups.map((group) => ({
      id: group._id.toString(),
      name: group.name,
      created_by: group.created_by.toString(),
      created_at: group.created_at,
      member_count: group.members.length,
    }));

    return res.json({ groups: formattedGroups });
  } catch (error) {
    console.error("Get groups error:", error.message);

    return res.status(500).json({
      error: "Could not load groups.",
    });
  }
});


// 2. Create a group

 // 2. Create a group
app.post("/api/chat/groups", authenticateToken, async (req, res) => {
  const name = typeof req.body.name === "string"
    ? req.body.name.trim()
    : "";

  if (!name || name.length > 100) {
    return res.status(400).json({
      error: "Group name must contain 1 to 100 characters.",
    });
  }

  try {
    const group = await Group.create({
      name,
      created_by: req.user.id,
      members: [req.user.id],
    });

    return res.status(201).json({
      group: {
        id: group._id.toString(),
        name: group.name,
        created_by: group.created_by.toString(),
        created_at: group.created_at,
        member_count: group.members.length,
      },
    });
  } catch (error) {
    console.error("Create group error:", error.message);

    return res.status(500).json({
      error: "Could not create group.",
    });
  }
});

app.get(
  "/api/chat/groups/:groupId/members",
  authenticateToken,
  async (req, res) => {
    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        members: req.user.id,
      }).populate(
        "members",
        "full_name chat_settings.displayName chat_settings.talent chat_settings.bio chat_settings.privacy"
      );

      if (!group) {
        return res.status(404).json({
          error: "Group not found or you are not a member.",
        });
      }

      return res.json({
        members: group.members.map((member) => {
          const isSelf = member._id.toString() === req.user.id;
          const canSeeProfile =
            isSelf || member.chat_settings?.privacy !== "Nobody";

          return {
            id: member._id.toString(),
            name: member.chat_settings?.displayName || member.full_name,
            ...(canSeeProfile
              ? {
                  talent: member.chat_settings?.talent || "",
                  bio: member.chat_settings?.bio || "",
                }
              : {}),
          };
        }),
      });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      console.error("Get group members error:", error.message);
      return res.status(500).json({ error: "Could not load group members." });
    }
  }
);

app.post(
  "/api/chat/groups/:groupId/members",
  authenticateToken,
  async (req, res) => {
    const userId =
      typeof req.body.user_id === "string" ? req.body.user_id.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Choose a valid ImpanoLink user." });
    }

    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        members: req.user.id,
      });

      if (!group) {
        return res.status(404).json({
          error: "Group not found or you are not a member.",
        });
      }

      const user = await User.findById(userId).select(
        "_id full_name chat_settings.displayName"
      );

      if (!user) {
        return res.status(404).json({
          error: "No ImpanoLink user found with that ID.",
        });
      }

      const alreadyMember = group.members.some(
        (memberId) => memberId.toString() === user._id.toString()
      );

      if (alreadyMember) {
        return res.status(409).json({
          error: "That user is already in this group.",
        });
      }

      group.members.addToSet(user._id);
      group.join_requests.pull({ user_id: user._id });
      await group.save();

      const member = {
        id: user._id.toString(),
        name: user.chat_settings?.displayName || user.full_name,
      };
      const groupSummary = {
        id: group._id.toString(),
        name: group.name,
        member_count: group.members.length,
      };

      io.to(`group:${group._id}`).emit("group:members:updated", groupSummary);
      io.to(`group:${group._id}`).emit("group:join-request:updated", {
        group_id: group._id.toString(),
      });
      io.to(`user:${user._id}`).emit("group:member:added", {
        group: groupSummary,
      });
      const notificationResult = await Promise.allSettled([
        createUserNotification(io, {
          recipient_id: user._id,
          type: "group-member-added",
          title: "Added to a group",
          message: `You were added to ${group.name}.`,
          group_id: group._id.toString(),
          related_user: { id: req.user.id },
        }),
      ]);
      const notificationSent = notificationResult[0].status === "fulfilled";
      if (!notificationSent) {
        console.error(
          "Could not notify a user that they were added to a group:",
          notificationResult[0].reason?.message || notificationResult[0].reason
        );
      }

      return res.status(201).json({
        member,
        group: groupSummary,
        notification_sent: notificationSent,
      });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      console.error("Add group member error:", error.message);
      return res.status(500).json({ error: "Could not add that member." });
    }
  }
);

app.post(
  "/api/chat/groups/:groupId/invite",
  authenticateToken,
  async (req, res) => {
    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        members: req.user.id,
      });

      if (!group) {
        return res.status(404).json({
          error: "Group not found or you are not a member.",
        });
      }

      if (!group.invite_code) {
        group.invite_code = crypto.randomBytes(24).toString("hex");
        await group.save();
      }

      return res.json({ invite_code: group.invite_code });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      console.error("Create group invite error:", error.message);
      return res.status(500).json({ error: "Could not create an invite link." });
    }
  }
);

app.delete(
  "/api/chat/groups/:groupId/members/me",
  authenticateToken,
  async (req, res) => {
    try {
      const group = await Group.findOne({
        _id: req.params.groupId,
        members: req.user.id,
      });

      if (!group) {
        return res.status(404).json({
          error: "Group not found or you are not a member.",
        });
      }

      const room = `group:${group._id}`;
      const isCreator = group.created_by.toString() === req.user.id;

      if (isCreator && group.members.length === 1) {
        await GroupMessage.deleteMany({ group_id: group._id });
        await group.deleteOne();
        io.to(room).emit("group:deleted", { id: group._id.toString() });
        return res.json({ deleted: true });
      }

      if (isCreator) {
        const nextOwner = group.members.find(
          (memberId) => memberId.toString() !== req.user.id
        );
        group.created_by = nextOwner;
      }

      group.members.pull(req.user.id);
      await group.save();

      io.to(room).emit("group:members:updated", {
        id: group._id.toString(),
        name: group.name,
        member_count: group.members.length,
      });
      io.to(room).emit("group:member:left", {
        group_id: group._id.toString(),
        user_id: req.user.id,
      });

      return res.json({ deleted: false });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      console.error("Leave group error:", error.message);
      return res.status(500).json({ error: "Could not leave this group." });
    }
  }
);



// 3. Get messages from a group
app.get(
  "/api/chat/groups/:groupId/messages",
  authenticateToken,
  async (req, res) => {
    try {
      const groupId = req.params.groupId;

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      const membership = await Group.findOne({
        _id: groupId,
        members: req.user.id,
      });

      if (!membership) {
        return res.status(403).json({
          error: "You are not a member of this group.",
        });
      }

      const messages = await GroupMessage.find({
        group_id: groupId,
      })
        .sort({ created_at: -1 })
        .limit(200)
        .populate("sender_id", "full_name chat_settings.displayName");

      const formattedMessages = messages.reverse().map((item) => ({
        id: item._id.toString(),
        group_id: item.group_id.toString(),
        sender_id: item.sender_id?._id.toString(),
        message: item.message,
        created_at: item.created_at,
        sender_name:
          item.sender_id?.chat_settings?.displayName ||
          item.sender_id?.full_name ||
          "User",
        reactions: formatReactions(item.reactions, req.user.id),
      }));

      return res.json({ messages: formattedMessages });
    } catch (error) {
      console.error("Get group messages error:", error.message);
      return res.status(500).json({
        error: "Could not load messages.",
      });
    }
  }
);


// 4. Send a message to a group
app.post(
  "/api/chat/groups/:groupId/messages",
  authenticateToken,
  async (req, res) => {
    try {
      const groupId = req.params.groupId;
      const message = typeof req.body.message === "string"
        ? req.body.message.trim()
        : "";

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return res.status(400).json({ error: "Invalid group ID." });
      }

      if (!message || message.length > 5000) {
        return res.status(400).json({
          error: "Message must contain 1 to 5000 characters.",
        });
      }

      const membership = await Group.findOne({
        _id: groupId,
        members: req.user.id,
      });

      if (!membership) {
        return res.status(403).json({
          error: "Join this group before sending messages.",
        });
      }

      const savedMessage = await GroupMessage.create({
        group_id: groupId,
        sender_id: req.user.id,
        message,
      });

      const user = await User.findById(req.user.id).select(
        "full_name chat_settings.displayName"
      );
      const messageData = {
        id: savedMessage._id.toString(),
        group_id: savedMessage.group_id.toString(),
        sender_id: savedMessage.sender_id.toString(),
        message: savedMessage.message,
        created_at: savedMessage.created_at,
        sender_name:
          user?.chat_settings?.displayName || user?.full_name || "User",
        reactions: [],
      };

      io.to(`group:${groupId}`).emit("group:message", messageData);

      return res.status(201).json({
        message: "Message sent successfully.",
        data: messageData,
      });
    } catch (error) {
      console.error("Send group message error:", error.message);
      return res.status(500).json({
        error: "Could not send message.",
      });
    }
  }
);

app.post(
  "/api/chat/groups/:groupId/messages/:messageId/reactions",
  authenticateToken,
  async (req, res) => {
    const { groupId, messageId } = req.params;
    const emoji = typeof req.body.emoji === "string" ? req.body.emoji : "";
    const allowedEmojis = ["❤️", "😂", "👍", "🔥", "👏", "🙏", "😍"];

    if (
      !mongoose.Types.ObjectId.isValid(groupId) ||
      !mongoose.Types.ObjectId.isValid(messageId)
    ) {
      return res.status(400).json({ error: "Invalid group or message ID." });
    }

    if (!allowedEmojis.includes(emoji)) {
      return res.status(400).json({ error: "Unsupported reaction." });
    }

    try {
      const membership = await Group.exists({
        _id: groupId,
        members: req.user.id,
      });

      if (!membership) {
        return res.status(403).json({
          error: "You are not a member of this group.",
        });
      }

      const savedMessage = await GroupMessage.findOne({
        _id: messageId,
        group_id: groupId,
      });

      if (!savedMessage) {
        return res.status(404).json({ error: "Message not found." });
      }

      const existingIndex = savedMessage.reactions.findIndex(
        (reaction) =>
          reaction.user_id.toString() === req.user.id &&
          reaction.emoji === emoji
      );

      if (existingIndex >= 0) {
        savedMessage.reactions.splice(existingIndex, 1);
      } else {
        savedMessage.reactions.push({
          user_id: req.user.id,
          emoji,
        });
      }

      await savedMessage.save();
      const reactions = formatReactions(savedMessage.reactions, req.user.id);
      const update = {
        group_id: groupId,
        message_id: messageId,
        reactions,
      };

      io.to(`group:${groupId}`).emit("group:message:reactions", update);
      return res.json(update);
    } catch (error) {
      console.error("Update group message reaction error:", error.message);
      return res.status(500).json({ error: "Could not update this reaction." });
    }
  }
);



async function startServer() {
  app.use((req, res) => {
    return res.status(404).json({ error: "API route not found." });
  });
  app.use(errorMiddleware);
  try {
    await mongoose.connect(process.env.DATABASE_URL);

    console.log("ImpanoLink MongoDB connected successfully!");

    cleanupExpiredStatuses().catch((error) => {
      console.error("Initial expired status cleanup error:", error.message);
    });
    const statusCleanupTimer = setInterval(() => {
      cleanupExpiredStatuses().catch((error) => {
        console.error("Expired status cleanup error:", error.message);
      });
    }, 15 * 60 * 1000);
    statusCleanupTimer.unref();

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`ImpanoLink server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

startServer();

async function shutdown() {
  server.close(async (error) => {
    if (error) {
      console.error("Could not close the HTTP server cleanly:", error.message);
      process.exitCode = 1;
    }

    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
    process.exit();
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
