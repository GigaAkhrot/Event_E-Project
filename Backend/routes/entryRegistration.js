
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const EntryRegistration = require("../models/EntryRegistration");
const { User } = require("../models/Auth/register");
const Expo = require("../models/Auth/expo");

const { verifyToken, checkRole } = require("./authMiddleware");

// REGISTER FOR VISITOR ENTRY PASS
router.post("/", verifyToken, checkRole("attendee"), async (req, res) => {
    try {
        const { expoId } = req.body;

        if (!expoId) {
            return res.status(400).json({
                success: false,
                message: "Exhibition ID is required.",
            });
        }

        // Get logged-in user
        const userId = req.user.id || req.user._id || req.user.userId;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Find exhibition
        const expo = await Expo.findById(expoId);

        if (!expo) {
            return res.status(404).json({
                success: false,
                message: "Exhibition not found.",
            });
        }

        // Check registration availability
        if (!expo.registrationOpen) {
            return res.status(400).json({
                success: false,
                message: "Registration is closed for this exhibition.",
            });
        }

        // Check existing registration
        const existingRegistration = await EntryRegistration.findOne({
            user: user._id,
            expo: expo._id,
        });

        if (existingRegistration) {
            return res.status(409).json({
                success: false,
                message: "You already have an entry pass for this exhibition.",
            });
        }

        // Generate unique pass ID
        const passId = `ES-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

        // Create registration
        const registration = await EntryRegistration.create({
            user: user._id,
            expo: expo._id,
            passId,
            status: "Valid",
        });

        return res.status(201).json({
            success: true,
            message: "Entry pass registered successfully.",
            registration: {
                _id: registration._id,
                passId: registration.passId,
                status: registration.status,
                visitorName: user.name,
                visitorEmail: user.email,
                expoTitle: expo.title,
                expoId: expo._id,
                registeredAt: registration.createdAt,
            },
        });

    } catch (error) {
        console.error("ENTRY REGISTRATION ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You already have an entry pass for this exhibition.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while registering entry pass.",
        });
    }
});

// GET LOGGED-IN USER'S PASSES
router.get("/my-passes", verifyToken, checkRole("attendee"), async (req, res) => {
    try {
        const userId = req.user.id || req.user._id || req.user.userId;

        const registrations = await EntryRegistration.find({
            user: userId,
        }).populate("expo", "title location startDate endDate");

        return res.status(200).json({
            success: true,
            registrations,
        });

    } catch (error) {
        console.error("FETCH ENTRY PASSES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Could not fetch entry passes.",
        });
    }
});

module.exports = router;
