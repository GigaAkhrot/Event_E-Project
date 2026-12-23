
const mongoose = require("mongoose");

const entryRegistrationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        expo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Expo",
            required: true,
        },

        passId: {
            type: String,
            required: true,
            unique: true,
        },

        status: {
            type: String,
            enum: ["Valid", "Used", "Cancelled"],
            default: "Valid",
        },

        checkedInAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

entryRegistrationSchema.index(
    { user: 1, expo: 1 },
    { unique: true }
);

const EntryRegistration =
    mongoose.models.EntryRegistration ||
    mongoose.model("EntryRegistration", entryRegistrationSchema);

module.exports = EntryRegistration;
