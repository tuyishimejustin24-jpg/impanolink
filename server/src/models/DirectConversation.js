const mongoose = require("mongoose");

const directConversationSchema = new mongoose.Schema(
  {
    participant_key: {
      type: String,
      required: true,
      unique: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    last_message: {
      type: String,
      default: "",
      maxlength: 5000,
    },
    last_message_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

directConversationSchema.index({ participants: 1, last_message_at: -1 });

module.exports = mongoose.model("DirectConversation", directConversationSchema);
