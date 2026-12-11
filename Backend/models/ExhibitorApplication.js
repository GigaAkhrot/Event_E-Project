const mongoose = require("mongoose");

const exhibitorApplicationSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expo",
      required: [true, "Expo ID is required"]
    },
    exhibitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Exhibitor ID is required"]
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },
    businessCategory: {
      type: String,
      default: "",
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    preferredZone: {
      type: String,
      enum: ["VIP", "Standard", "Corner", "Entrance"],
      default: "Standard"
    },
    preferredSize: {
      type: String,
      default: "10x10 ft",
      trim: true
    },
    requestedBoothId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booth",
      default: null
    },
    assignedBoothId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booth",
      default: null
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    adminNote: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Ek exhibitor ek expo mein multiple duplicate pending applications na bheje
exhibitorApplicationSchema.index({ expoId: 1, exhibitorId: 1 }, { unique: true });

module.exports = mongoose.model("ExhibitorApplication", exhibitorApplicationSchema);