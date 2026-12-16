const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expo",
      required: [true, "Expo ID is required"]
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender ID is required"]
    },
    senderRole: {
      type: String,
      enum: ["admin", "exhibitor", "attendee"],
      required: true
    },
    chatType: {
      type: String,
      enum: ["admin", "neighbour","attendee"],
      required: true
    },
    // Jab chatType "neighbour" ho toh kis exhibitor user ko message ja raha hai
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    // Optional: kaun se booth se contact ho raha hai
    senderBoothId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booth",
      default: null
    },
    receiverBoothId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booth",
      default: null
    },
    subject: {
      type: String,
      default: "",
      trim: true
    },
    message: {
      type: String,
      required: [true, "Message text is required"],
      trim: true
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

messageSchema.index({ expoId: 1, chatType: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);