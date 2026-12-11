const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const ScheduleSession = require("../models/ScheduleSession");
const Expo = require("../models/Auth/expo");
const { verifyToken, checkRole } = require("./authMiddleware");

// 1. ALL: Kisi expo ka complete schedule dekhein (Optional filter: ?date=2026-12-17&hall=Hall+1)
router.get("/expo/:expoId", async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const filter = { expoId };
    if (req.query.hall) {
      filter["location.hallOrRoom"] = req.query.hall;
    }
    if (req.query.date) {
      const startOfDay = new Date(`${req.query.date}T00:00:00.000Z`);
      const endOfDay = new Date(`${req.query.date}T23:59:59.999Z`);
      if (!Number.isNaN(startOfDay.getTime())) {
        filter.sessionDate = { $gte: startOfDay, $lte: endOfDay };
      }
    }

    const sessions = await ScheduleSession.find(filter).sort({
      sessionDate: 1,
      "timeSlot.startTime": 1
    });

    res.status(200).json({ count: sessions.length, sessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. ADMIN: Naya session / time slot add karein
router.post("/", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const {
      expoId,
      title,
      description,
      sessionDate,
      timeSlot,
      location,
      speakers,
      category,
      status
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const expoExists = await Expo.findById(expoId);
    if (!expoExists) {
      return res.status(404).json({ message: "Expo not found" });
    }

    const session = new ScheduleSession({
      expoId,
      title,
      description,
      sessionDate,
      timeSlot,
      location,
      speakers: Array.isArray(speakers) ? speakers : [],
      category: category || "Other",
      status: status || "Scheduled"
    });

    await session.save();
    res.status(201).json({ message: "Schedule session created successfully", session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. ADMIN: Session time slot, speakers, ya location update karein
router.put("/:sessionId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const updated = await ScheduleSession.findByIdAndUpdate(
      sessionId,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({ message: "Session updated successfully", session: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. ADMIN: Session delete karein
router.delete("/:sessionId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const deleted = await ScheduleSession.findByIdAndDelete(sessionId);
    if (!deleted) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({ message: "Session deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;