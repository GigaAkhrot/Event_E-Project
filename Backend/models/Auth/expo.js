const mongoose = require("mongoose");

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Expo title is required"],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true
    },
    theme: {
      type: String,
      trim: true,
      default: ""
    },

    // Expo cover image (Base64)
    coverImage: {
      type: String,
      default: ""
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"]
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
      validate: {
        validator: function (value) {
          return !this.startDate || value >= this.startDate;
        },
        message: "End date cannot be before start date"
      }
    },
    status: {
      type: String,
      enum: ["Draft", "Upcoming", "Ongoing", "Completed"],
      default: "Draft"
    },
    registrationOpen: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Expo", expoSchema);