const mongoose = require("mongoose");

const chatSettingsSchema = new mongoose.Schema(
  {
    displayName: { type: String, default: "" },
    talent: { type: String, default: "" },
    bio: { type: String, default: "" },
    language: { type: String, default: "Kinyarwanda" },
    notifications: { type: Boolean, default: true },
    sounds: { type: Boolean, default: true },
    enterToSend: { type: Boolean, default: true },
    onlineStatus: { type: Boolean, default: true },
    privacy: { type: String, default: "Everyone" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    password_hash: {
      type: String,
      required: false,
    },

    role: {
      type: String,
      required: true,
      enum: ["talent", "employer"],
    },

    chat_settings: {
      type: chatSettingsSchema,
      default: () => ({}),
    },

    email_verified: {
      type: Boolean,
      default: false,
    },
    verification_code_hash: {
    type: String,
    },

    verification_code_expires: {
  type: Date,
    },
    password_reset_token_hash: {
    type: String,
    },

   password_reset_expires: {
   type: Date,
   },

   },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

module.exports = mongoose.model("User", userSchema);