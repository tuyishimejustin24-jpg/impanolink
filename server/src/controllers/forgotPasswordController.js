
const crypto = require("crypto");
const User = require("../models/User");
const {
  sendForgotPasswordEmail,
} = require("./emailController");

const sendForgotPasswordCode = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    // Use the same response to avoid revealing registered emails.
    if (!user) {
      return res.status(200).json({
        message: "If the account exists, a reset email will be sent.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    user.password_reset_token_hash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    user.password_reset_expires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password/${token}`;

    try {
      await sendForgotPasswordEmail(
        user.email,
        user.full_name,
        resetLink
      );
    } catch (emailError) {
      user.password_reset_token_hash = undefined;
      user.password_reset_expires = undefined;
      await user.save();
      throw emailError;
    }

    return res.status(200).json({
      message: "If the account exists, a reset email will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Unable to process password reset request",
    });
  }
};

module.exports = {
  sendForgotPasswordCode,
};
