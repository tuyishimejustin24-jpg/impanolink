
const express = require("express");

const {
  sendForgotPasswordCode,
} = require("../controllers/forgotPasswordController");

const {
  resetPassword,
} = require("../controllers/resetPasswordController");

const router = express.Router();

router.post("/forgot-password", sendForgotPasswordCode);

router.post("/reset-password", resetPassword);

module.exports = router;
