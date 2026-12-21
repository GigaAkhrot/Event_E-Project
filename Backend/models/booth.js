const mongoose = require("mongoose");

const boothSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expo",
      required: [true, "Expo ID is required"]
    },
    boothNumber: {
      type: String,
      required: [true, "Booth number is required"],
      trim: true
    },
    zone: {
      type: String,
      enum: ["VIP", "Standard", "Corner", "Entrance"],
      default: "Standard"
    },
    size: {
      type: String,
      default: "10x10 ft",
      trim: true
    },
    price: {
      type: Number,
      required: [true, "Booth price is required"],
      min: 0
    },
    coordinates: {
      row: { type: Number, required: true, min: 0 },
      col: { type: Number, required: true, min: 0 }
    },
    status: {
      type: String,
   status: {
      type: String,
      enum: ["available", "pending", "reserved", "booked", "blocked"],
      default: "available"
    },
    },
    exhibitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    boothDetails: {
      companyName: { type: String, default: "", trim: true },
      companyLogo: { type: String, default: "" },
      boothBanner: { type: String, default: "" },
      description: { type: String, default: "", trim: true },
      productsOrServices: [
        {
          name: { type: String, required: true, trim: true },
          category: { type: String, default: "", trim: true },
          description: { type: String, default: "", trim: true },
          image: { type: String, default: "" }
        }
      ],
      staff: [
        {
          name: { type: String, required: true, trim: true },
          role: { type: String, default: "", trim: true },
          contact: { type: String, default: "", trim: true }
        }
      ]
    }
  },
  {
    timestamps: true
  }
);

boothSchema.index({ expoId: 1, boothNumber: 1 }, { unique: true });
boothSchema.index({ expoId: 1, "coordinates.row": 1, "coordinates.col": 1 }, { unique: true });

module.exports = mongoose.model("Booth", boothSchema);