const mongoose = require("mongoose");

const scheduleSessionSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expo",
      required: [true, "Expo ID is required"]
    },
    title: {
      type: String,
      required: [true, "Session title is required"],
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    sessionDate: {
      type: Date,
      required: [true, "Session date is required"]
    },
    timeSlot: {
      startTime: {
        type: String,
        required: [true, "Start time is required"],
        trim: true
      },
      endTime: {
        type: String,
        required: [true, "End time is required"],
        trim: true
      }
    },
    location: {
      locationType: {
        type: String,
        enum: ["Booth", "Hall", "Room", "Other"],
        default: "Booth",
        trim: true
      },
      booth: {
        type: String,
        default: "",
        trim: true
      },
      hallOrRoom: {
        type: String,
        default: "",
        trim: true
      },
      venue: {
        type: String,
        default: "Karachi Expo Centre",
        trim: true
      }
    },
    speakers: [
      {
        name: { type: String, required: true, trim: true },
        roleOrTitle: { type: String, default: "", trim: true },
        organization: { type: String, default: "", trim: true },
        topic: { type: String, default: "", trim: true },
        image: { type: String, default: "", trim: true } // Base64 image stored here
      }
    ],
    image: {
      type: String,
      default: "",
      trim: true
    },
    category: {
      type: String,
      enum: ["Keynote", "Panel", "Workshop", "Book Launch", "Networking", "Other"],
      default: "Other"
    },
    status: {
      type: String,
      enum: ["Scheduled", "Ongoing", "Completed", "Cancelled"],
      default: "Scheduled"
    }
  },
  {
    timestamps: true
  }
);

scheduleSessionSchema.index({ expoId: 1, sessionDate: 1, "timeSlot.startTime": 1 });

module.exports = mongoose.model("ScheduleSession", scheduleSessionSchema);