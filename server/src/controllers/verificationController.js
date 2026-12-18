
const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const verificationCodeTemplate = require("../templates/verificationCodeTemplate");

// Send Verification Code
const sendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.email_verified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();

    user.verification_code_hash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex");

    user.verification_code_expires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();

    await sendEmail({
      to: user.email,
      subject: "ImpanoLink Email Verification Code",
      html: verificationCodeTemplate({
        name: user.full_name,
        code,
      }),
      text: `Your ImpanoLink verification code is ${code}. It expires in 10 minutes.`,
    });

    return res.status(200).json({
      message: "Verification code sent successfully",
    });
  } catch (error) {
    console.error("Verification email error:", error);

    return res.status(500).json({
      message: "Failed to send verification code",
    });
  }
};

// Verify Email Code
const verifyEmailCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        message: "Email and verification code are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.email_verified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    const codeHash = crypto
      .createHash("sha256")
      .update(String(code))
      .digest("hex");

    if (
      !user.verification_code_hash ||
      user.verification_code_hash !== codeHash
    ) {
      return res.status(400).json({
        message: "Invalid verification code",
      });
    }

    if (
      !user.verification_code_expires ||
      user.verification_code_expires < new Date()
    ) {
      return res.status(400).json({
        message: "Verification code has expired",
      });
    }

    user.email_verified = true;
    user.verification_code_hash = undefined;
    user.verification_code_expires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("Verify email error:", error);

    return res.status(500).json({
      message: "Failed to verify email",
    });
  }
};

module.exports = {
  sendVerificationCode,
  verifyEmailCode,
};
 