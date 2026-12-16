const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const SessionBooking = require("../models/Auth/SessionBooking");
const ScheduleSession = require("../models/ScheduleSession");
const { verifyToken, checkRole } = require("./authMiddleware");

// REGISTER FOR SESSION
router.post("/:sessionId/register", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await ScheduleSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    let booking = await SessionBooking.findOne({
      userId: req.user.id,
      sessionId
    });

    if (booking && booking.isRegistered) {
      return res.status(400).json({ message: "Already registered for this session" });
    }

    if (!booking) {
      booking = new SessionBooking({
        userId: req.user.id,
        sessionId,
        expoId: session.expoId,
        isRegistered: true
      });
    } else {
      booking.isRegistered = true;
    }

    await booking.save();

    res.status(200).json({
      message: "Session registration successful",
      booking
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// BOOKMARK SESSION
router.post("/:sessionId/bookmark", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await ScheduleSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    let booking = await SessionBooking.findOne({
      userId: req.user.id,
      sessionId
    });

    if (!booking) {
      booking = new SessionBooking({
        userId: req.user.id,
        sessionId,
        expoId: session.expoId,
        isBookmarked: true
      });
    } else {
      booking.isBookmarked = true;
    }

    await booking.save();

    res.status(200).json({
      message: "Session bookmarked successfully",
      booking
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// REMOVE BOOKMARK
router.delete("/:sessionId/bookmark", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const { sessionId } = req.params;

    const booking = await SessionBooking.findOne({
      userId: req.user.id,
      sessionId
    });

    if (!booking || !booking.isBookmarked) {
      return res.status(404).json({ message: "Bookmark not found" });
    }

    booking.isBookmarked = false;
    await booking.save();

    res.status(200).json({ message: "Bookmark removed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// SET REMINDER
router.patch("/:sessionId/reminder", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { reminder } = req.body;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    if (typeof reminder !== "boolean") {
      return res.status(400).json({ message: "Reminder must be true or false" });
    }

    const session = await ScheduleSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    let booking = await SessionBooking.findOne({
      userId: req.user.id,
      sessionId
    });

    if (!booking) {
      booking = new SessionBooking({
        userId: req.user.id,
        sessionId,
        expoId: session.expoId,
        reminder
      });
    } else {
      booking.reminder = reminder;
    }

    await booking.save();

    res.status(200).json({
      message: reminder ? "Reminder enabled" : "Reminder disabled",
      booking
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET MY SESSION BOOKINGS
router.get("/my-sessions", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const bookings = await SessionBooking.find({
      userId: req.user.id
    }).populate("sessionId");

    res.status(200).json({
      count: bookings.length,
      bookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;