const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const ScheduleSession = require("../models/ScheduleSession");
const Expo = require("../models/Auth/expo");
const { verifyToken, checkRole } = require("./authMiddleware");

const MAX_BASE64_LENGTH = 5 * 1024 * 1024; // ~5MB string limit

function normalizeBase64Image(rawImage) {
  if (!rawImage || typeof rawImage !== "string") return { value: "" };
  const trimmed = rawImage.trim();
  if (!trimmed) return { value: "" };

  const isDataUrl = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(
    trimmed
  );
  const isRawBase64 = /^[A-Za-z0-9+/=]+$/.test(trimmed);

  if (!isDataUrl && !isRawBase64) {
    return { error: "Invalid Base64 image format (PNG, JPG, WEBP, GIF allowed)" };
  }

  if (trimmed.length > MAX_BASE64_LENGTH) {
    return { error: "Image size too large (max ~3.5MB recommended)" };
  }

  return {
    value: isDataUrl ? trimmed : `data:image/png;base64,${trimmed}`,
  };
}

function normalizeSpeakers(speakers) {
  if (!Array.isArray(speakers)) return { speakers: [] };

  const cleaned = [];
  for (const sp of speakers) {
    if (!sp) continue;
    const name = typeof sp === "string" ? sp.trim() : String(sp.name || "").trim();
    if (!name) continue;

    const rawImg = typeof sp === "object" ? sp.image || "" : "";
    const imgCheck = normalizeBase64Image(rawImg);
    if (imgCheck.error) {
      return { error: imgCheck.error };
    }

    cleaned.push({
      name,
      roleOrTitle: typeof sp === "object" ? String(sp.roleOrTitle || "").trim() : "",
      organization: typeof sp === "object" ? String(sp.organization || "").trim() : "",
      topic: typeof sp === "object" ? String(sp.topic || "").trim() : "",
      image: imgCheck.value || "",
    });
  }

  return { speakers: cleaned };
}

function normalizeLocation(rawLocation, expo) {
  const booth = String(rawLocation?.booth || "").trim();
  const hallOrRoom = String(rawLocation?.hallOrRoom || "").trim();
  const requestedType = String(rawLocation?.locationType || "").trim();

  const locationType =
    requestedType || (booth ? "Booth" : hallOrRoom ? "Hall" : "Booth");

  return {
    locationType,
    booth,
    hallOrRoom,
    venue: String(rawLocation?.venue || expo?.location || "Karachi Expo Centre").trim(),
  };
}

function validateSessionDateWithinExpo(sessionDate, expo) {
  if (!sessionDate) {
    return { error: "Session date is required" };
  }

  const targetDate = new Date(sessionDate);
  if (Number.isNaN(targetDate.getTime())) {
    return { error: "Invalid session date" };
  }

  const targetDay = targetDate.toISOString().slice(0, 10);

  if (expo?.startDate) {
    const startObj = new Date(expo.startDate);
    if (!Number.isNaN(startObj.getTime())) {
      const startDay = startObj.toISOString().slice(0, 10);
      if (targetDay < startDay) {
        return {
          error: `Session date cannot be before "${expo.title || "Expo"}" start date (${startDay})`,
        };
      }
    }
  }

  if (expo?.endDate) {
    const endObj = new Date(expo.endDate);
    if (!Number.isNaN(endObj.getTime())) {
      const endDay = endObj.toISOString().slice(0, 10);
      if (targetDay > endDay) {
        return {
          error: `Session date cannot be after "${expo.title || "Expo"}" end date (${endDay})`,
        };
      }
    }
  }

  return { valid: true };
}

// 1. READ BY EXPO (Fast parallel + .lean() query)
router.get("/expo/:expoId", async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const filter = { expoId };
    if (req.query.booth) {
      filter["location.booth"] = req.query.booth;
    }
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

    const [expo, sessions] = await Promise.all([
      Expo.findById(expoId).select("title startDate endDate location status").lean(),
      ScheduleSession.find(filter)
        .sort({ sessionDate: 1, "timeSlot.startTime": 1 })
        .lean(),
    ]);

    if (!expo) {
      return res.status(404).json({ message: "Expo not found" });
    }

    res.status(200).json({
      expo,
      count: sessions.length,
      sessions,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. READ SINGLE SESSION
router.get("/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const session = await ScheduleSession.findById(sessionId)
      .populate("expoId", "title startDate endDate location")
      .lean();

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({ session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. CREATE: ADMIN kisi expo ke andar naya session add karein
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
      image,
      category,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const expo = await Expo.findById(expoId)
      .select("title startDate endDate location")
      .lean();
    if (!expo) {
      return res.status(404).json({ message: "Selected expo not found" });
    }

    const dateCheck = validateSessionDateWithinExpo(sessionDate, expo);
    if (dateCheck.error) {
      return res.status(400).json({ message: dateCheck.error });
    }

    const normalizedLocation = normalizeLocation(location, expo);
    if (!normalizedLocation.booth && !normalizedLocation.hallOrRoom) {
      return res.status(400).json({ message: "Booth or Hall/Room is required" });
    }

    const speakerResult = normalizeSpeakers(speakers);
    if (speakerResult.error) {
      return res.status(400).json({ message: speakerResult.error });
    }

    const imageCheck = normalizeBase64Image(image);
    if (imageCheck.error) {
      return res.status(400).json({ message: imageCheck.error });
    }

    const session = await ScheduleSession.create({
      expoId: expo._id,
      title,
      description: description || "",
      sessionDate,
      timeSlot,
      location: normalizedLocation,
      speakers: speakerResult.speakers,
      image: imageCheck.value || "",
      category: category || "Other",
      status: status || "Scheduled",
    });

    res.status(201).json({
      message: `Session added under "${expo.title}" successfully`,
      session,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. UPDATE: ADMIN kisi expo ke session ko update karein
router.put("/:sessionId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const existingSession = await ScheduleSession.findById(sessionId)
      .select("expoId sessionDate location")
      .lean();
    if (!existingSession) {
      return res.status(404).json({ message: "Session not found" });
    }

    const targetExpoId = req.body.expoId || existingSession.expoId;
    if (!mongoose.Types.ObjectId.isValid(targetExpoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const expo = await Expo.findById(targetExpoId)
      .select("title startDate endDate location")
      .lean();
    if (!expo) {
      return res.status(404).json({ message: "Associated expo not found" });
    }

    const effectiveDate = req.body.sessionDate || existingSession.sessionDate;
    const dateCheck = validateSessionDateWithinExpo(effectiveDate, expo);
    if (dateCheck.error) {
      return res.status(400).json({ message: dateCheck.error });
    }

    const updateFields = { ...req.body, expoId: expo._id };

    if (req.body.location !== undefined) {
      const mergedLocation = {
        ...(existingSession.location || {}),
        ...req.body.location,
      };
      const normalizedLocation = normalizeLocation(mergedLocation, expo);
      if (!normalizedLocation.booth && !normalizedLocation.hallOrRoom) {
        return res.status(400).json({ message: "Booth or Hall/Room is required" });
      }
      updateFields.location = normalizedLocation;
    }

    if (req.body.speakers !== undefined) {
      const speakerResult = normalizeSpeakers(req.body.speakers);
      if (speakerResult.error) {
        return res.status(400).json({ message: speakerResult.error });
      }
      updateFields.speakers = speakerResult.speakers;
    }

    if (req.body.image !== undefined) {
      const imageCheck = normalizeBase64Image(req.body.image);
      if (imageCheck.error) {
        return res.status(400).json({ message: imageCheck.error });
      }
      updateFields.image = imageCheck.value || "";
    }

    const updated = await ScheduleSession.findByIdAndUpdate(
      sessionId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({
      message: "Session updated successfully",
      session: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. DELETE: ADMIN session delete karein
router.delete("/:sessionId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const deleted = await ScheduleSession.findByIdAndDelete(sessionId).select("_id").lean();
    if (!deleted) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({ message: "Session deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;