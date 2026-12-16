const mongoose = require("mongoose");

const sessionBookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ScheduleSession",
      required: true
    },
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expo",
      required: true
    },
    isBookmarked: {
      type: Boolean,
      default: false
    },
    isRegistered: {
      type: Boolean,
      default: false
    },
    reminder: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

sessionBookingSchema.index(
  { userId: 1, sessionId: 1 },
  { unique: true }
);

module.exports = mongoose.model("SessionBooking", sessionBookingSchema);