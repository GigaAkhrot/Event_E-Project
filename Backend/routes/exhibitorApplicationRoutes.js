const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const ExhibitorApplication = require("../models/ExhibitorApplication");
const Booth = require("../models/booth");
const Expo = require("../models/Auth/expo");
const { verifyToken, checkRole } = require("./authMiddleware");

// ==========================================
// EXHIBITOR: Application Submit & View
// ==========================================

// 1. EXHIBITOR: Expo ke liye application submit karein
router.post("/", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const {
      expoId,
      companyName,
      businessCategory,
      description,
      preferredZone,
      preferredSize,
      requestedBoothId
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ message: "Expo not found" });
    }

    if (requestedBoothId && !mongoose.Types.ObjectId.isValid(requestedBoothId)) {
      return res.status(400).json({ message: "Invalid requestedBoothId" });
    }

    const application = new ExhibitorApplication({
      expoId,
      exhibitorId: req.user.id,
      companyName,
      businessCategory,
      description,
      preferredZone: preferredZone || "Standard",
      preferredSize: preferredSize || "10x10 ft",
      requestedBoothId: requestedBoothId || null
    });

    await application.save();

    res.status(201).json({
      message: "Exhibitor application submitted successfully",
      application
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Aap is expo ke liye pehle hi application submit kar chuke hain"
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. EXHIBITOR: Apni submitted applications dekhein
router.get("/", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const applications = await ExhibitorApplication.find({ exhibitorId: req.user.id })
      .populate("expoId", "title location startDate endDate status")
      .populate("requestedBoothId", "boothNumber zone size price status")
      .populate("assignedBoothId", "boothNumber zone size price status")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ADMIN: View, Approve / Reject & Assign Booth
// ==========================================

// 3. ADMIN: Saari ya kisi expo/status ki applications dekhein
router.get("/admin", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const filter = {};
    if (req.query.expoId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.expoId)) {
        return res.status(400).json({ message: "Invalid expoId" });
      }
      filter.expoId = req.query.expoId;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const applications = await ExhibitorApplication.find(filter)
      .populate("expoId", "title location startDate endDate")
      .populate("exhibitorId", "name email")
      .populate("requestedBoothId", "boothNumber zone size price status")
      .populate("assignedBoothId", "boothNumber zone size price status")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. ADMIN: Application Approve karein aur Booth Assign karein
router.put("/:applicationId/approve", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { boothId, adminNote } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ message: "Invalid applicationId" });
    }

    const application = await ExhibitorApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const targetBoothId = boothId || application.requestedBoothId;
    if (!targetBoothId || !mongoose.Types.ObjectId.isValid(targetBoothId)) {
      return res.status(400).json({ message: "Approve karne ke liye valid boothId zaroori hai" });
    }

    // Booth atomically assign karein taake double booking na ho
    const booth = await Booth.findOneAndUpdate(
      {
        _id: targetBoothId,
        expoId: application.expoId,
        status: { $in: ["available", "reserved"] }
      },
      {
        $set: {
          status: "booked",
          exhibitorId: application.exhibitorId,
          "boothDetails.companyName": application.companyName,
          "boothDetails.description": application.description
        }
      },
      { new: true }
    );

    if (!booth) {
      return res.status(409).json({
        message: "Selected booth ya toh mojood nahi, kisi aur expo ka hai, ya pehle se booked hai"
      });
    }

    // Agar pehle koi aur booth assign tha toh usay free karein
    if (
      application.assignedBoothId &&
      application.assignedBoothId.toString() !== booth._id.toString()
    ) {
      await Booth.findByIdAndUpdate(application.assignedBoothId, {
        $set: {
          status: "available",
          exhibitorId: null,
          "boothDetails.companyName": "",
          "boothDetails.description": ""
        }
      });
    }

    application.status = "approved";
    application.assignedBoothId = booth._id;
    if (adminNote !== undefined) application.adminNote = adminNote;
    await application.save();

    res.status(200).json({
      message: "Application approved aur booth assign ho gaya",
      application,
      assignedBooth: booth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. ADMIN: Application Reject karein
router.put("/:applicationId/reject", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { adminNote } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ message: "Invalid applicationId" });
    }

    const application = await ExhibitorApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Agar pehle booth assign tha toh reject karne par booth free karein
    if (application.assignedBoothId) {
      await Booth.findByIdAndUpdate(application.assignedBoothId, {
        $set: {
          status: "available",
          exhibitorId: null,
          "boothDetails.companyName": "",
          "boothDetails.description": ""
        }
      });
    }

    application.status = "rejected";
    application.assignedBoothId = null;
    if (adminNote !== undefined) application.adminNote = adminNote;
    await application.save();

    res.status(200).json({
      message: "Application rejected",
      application
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. ADMIN: Approved application ka booth change / reassign karein
router.put("/:applicationId/reassign-booth", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { newBoothId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId) || !mongoose.Types.ObjectId.isValid(newBoothId)) {
      return res.status(400).json({ message: "Invalid applicationId ya newBoothId" });
    }

    const application = await ExhibitorApplication.findById(applicationId);
    if (!application || application.status !== "approved") {
      return res.status(400).json({ message: "Sirf approved application ka booth reassign ho sakta hai" });
    }

    const newBooth = await Booth.findOneAndUpdate(
      { _id: newBoothId, expoId: application.expoId, status: "available" },
      {
        $set: {
          status: "booked",
          exhibitorId: application.exhibitorId,
          "boothDetails.companyName": application.companyName,
          "boothDetails.description": application.description
        }
      },
      { new: true }
    );

    if (!newBooth) {
      return res.status(409).json({ message: "New booth available nahi hai" });
    }

    if (application.assignedBoothId) {
      await Booth.findByIdAndUpdate(application.assignedBoothId, {
        $set: {
          status: "available",
          exhibitorId: null,
          "boothDetails.companyName": "",
          "boothDetails.description": ""
        }
      });
    }

    application.assignedBoothId = newBooth._id;
    await application.save();

    res.status(200).json({
      message: "Booth reassigned successfully",
      application,
      assignedBooth: newBooth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;