
const express = require("express");

const {
  sendVerificationCode,
  verifyEmailCode,
} = require("../controllers/verificationController");

const router = express.Router();

router.post("/send-code", sendVerificationCode);

router.post("/verify-code", verifyEmailCode);

module.exports = router;
