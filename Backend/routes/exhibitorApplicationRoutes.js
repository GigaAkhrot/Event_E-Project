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

// 1. EXHIBITOR: Submit application for the expo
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

    // Check if the requested booth is still available
    if (requestedBoothId) {
      const targetBooth = await Booth.findOne({ _id: requestedBoothId, expoId });
      if (!targetBooth) {
        return res.status(404).json({ message: "Requested booth not found in this expo" });
      }
      if (targetBooth.status !== "available") {
        return res.status(409).json({
          message: `This booth is currently ${targetBooth.status} and cannot be requested`
        });
      }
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

    // Mark the requested booth as "pending" until admin approves or rejects
    if (requestedBoothId) {
      await Booth.findByIdAndUpdate(requestedBoothId, {
        $set: { status: "pending" }
      });
    }

    res.status(201).json({
      message: "Exhibitor application submitted successfully",
      application
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "You have already submitted an application for this expo"
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. EXHIBITOR: View your submitted applications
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

// 4. ADMIN: Approve application and assign booth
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
      return res.status(400).json({ message: "A valid boothId is required to approve" });
    }

    // Atomically assign the booth (now allows "pending" as well)
    const booth = await Booth.findOneAndUpdate(
      {
        _id: targetBoothId,
        expoId: application.expoId,
        status: { $in: ["available", "reserved", "pending"] }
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
        message: "Selected booth either does not exist, belongs to another expo, or is already booked"
      });
    }

    // If admin approved a different booth than the one requested, free the requested pending booth
    if (
      application.requestedBoothId &&
      application.requestedBoothId.toString() !== booth._id.toString()
    ) {
      await Booth.findOneAndUpdate(
        { _id: application.requestedBoothId, status: "pending" },
        { $set: { status: "available" } }
      );
    }

    // Free the previous booth if another booth was already assigned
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
      message: "Application approved and booth assigned",
      application,
      assignedBooth: booth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. ADMIN: Reject application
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

    // Free the assigned booth upon rejection if one was previously assigned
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

    // Also free the requested booth if it is still marked as "pending"
    if (application.requestedBoothId) {
      await Booth.findOneAndUpdate(
        { _id: application.requestedBoothId, status: "pending" },
        {
          $set: {
            status: "available",
            exhibitorId: null,
            "boothDetails.companyName": "",
            "boothDetails.description": ""
          }
        }
      );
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

// 6. ADMIN: Change / reassign booth for an approved application
router.put("/:applicationId/reassign-booth", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { newBoothId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId) || !mongoose.Types.ObjectId.isValid(newBoothId)) {
      return res.status(400).json({ message: "Invalid applicationId or newBoothId" });
    }

    const application = await ExhibitorApplication.findById(applicationId);
    if (!application || application.status !== "approved") {
      return res.status(400).json({ message: "Only an approved application's booth can be reassigned" });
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
      return res.status(409).json({ message: "New booth is not available" });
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