const User = require("../models/User");

async function requireConfiguredAdmin(req, res, next) {
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  if (adminEmails.length === 0) {
    return res.status(503).json({
      error: "Category administration is not configured on the server.",
    });
  }

  try {
    const user = await User.findById(req.user.id).select("email");
    if (!user) {
      return res.status(401).json({ error: "Please log in again." });
    }

    if (!adminEmails.includes(user.email.toLowerCase())) {
      return res.status(403).json({
        error: "Only a configured ImpanoLink administrator can do this.",
      });
    }

    return next();
  } catch (error) {
    console.error("Check category administrator error:", error.message);
    return res.status(500).json({
      error: "Could not verify category administration access.",
    });
  }
}

module.exports = requireConfiguredAdmin;
