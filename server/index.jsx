require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const User = require("./models/User");
const Message = require("./models/Message");
const Group = require("./models/Group");
const GroupMessage = require("./models/GroupMessage");


const app = express();

const PORT = process.env.PORT || 5000;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}


app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5175",
    "https://impanolink-b79x.vercel.app"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));


app.use(express.json({ limit: "10kb" }));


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

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;



  if (!token) {
    return res.status(401).json({
      error: "Please log in first.",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    console.error("JWT ERROR:", error.name, error.message);

    return res.status(401).json({
      error: "Your session is invalid or expired. Please log in again.",
    });
  }
}



app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const userRecord = await User.findById(req.user.id).select(
      "full_name email role created_at"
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
    };

    return res.json({ user });
  } catch (error) {
    console.error("Profile error:", error.message);

    return res.status(500).json({
      error: "Could not load your profile.",
    });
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
      },
    });
  } catch (error) {
    console.error("Create group error:", error.message);

    return res.status(500).json({
      error: "Could not create group.",
    });
  }
});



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
        .sort({ created_at: 1 })
        .limit(200)
        .populate("sender_id", "full_name");

      const formattedMessages = messages.map((item) => ({
        id: item._id.toString(),
        group_id: item.group_id.toString(),
        sender_id: item.sender_id?._id.toString(),
        message: item.message,
        created_at: item.created_at,
        sender_name: item.sender_id?.full_name || "User",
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

      const user = await User.findById(req.user.id).select("full_name");

      return res.status(201).json({
        message: "Message sent successfully.",
        data: {
          id: savedMessage._id.toString(),
          group_id: savedMessage.group_id.toString(),
          sender_id: savedMessage.sender_id.toString(),
          message: savedMessage.message,
          created_at: savedMessage.created_at,
          sender_name: user?.full_name || "User",
        },
      });
    } catch (error) {
      console.error("Send group message error:", error.message);
      return res.status(500).json({
        error: "Could not send message.",
      });
    }
  }
);



async function startServer() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);

    console.log("ImpanoLink MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`ImpanoLink server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

startServer();

process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed.");
  process.exit(0);
});
