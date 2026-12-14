const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Message = require("../models/Message");
const Booth = require("../models/booth");
const { verifyToken, checkRole } = require("./authMiddleware");

// 1. EXHIBITOR: List other booths / neighbours in the same expo
router.get("/neighbours/:expoId", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const booths = await Booth.find({
      expoId,
      exhibitorId: { $ne: null, $ne: req.user.id }
    }).populate("exhibitorId", "name email companyName");

    const neighbours = booths.map((b) => ({
      boothId: b._id,
      boothNumber: b.boothNumber || b.title || b.name || "",
      zone: b.zone || "",
      exhibitor: b.exhibitorId
    }));

    res.status(200).json({ count: neighbours.length, neighbours });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. EXHIBITOR <-> ADMIN: Get chat history
router.get("/admin/:expoId", verifyToken, async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const targetExhibitorId =
      req.user.role === "admin" && req.query.exhibitorId
        ? req.query.exhibitorId
        : req.user.id;

    const messages = await Message.find({
      expoId,
      chatType: "admin",
      $or: [{ senderId: targetExhibitorId }, { receiverId: targetExhibitorId }]
    }).sort({ createdAt: 1 });

    res.status(200).json({ count: messages.length, messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. EXHIBITOR <-> ADMIN: Send a message
router.post("/admin/:expoId", verifyToken, async (req, res) => {
  try {
    const { expoId } = req.params;
    const { message, receiverId, senderBoothId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const doc = new Message({
      expoId,
      senderId: req.user.id,
      senderRole: req.user.role,
      chatType: "admin",
      receiverId: req.user.role === "admin" ? receiverId || null : null,
      senderBoothId: senderBoothId || null,
      message: message.trim()
    });

    await doc.save();
    res.status(201).json({ message: "Message sent to admin", data: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. EXHIBITOR <-> NEIGHBOUR: Get chat history
router.get("/neighbour/:expoId/:peerUserId", verifyToken, async (req, res) => {
  try {
    const { expoId, peerUserId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId) || !mongoose.Types.ObjectId.isValid(peerUserId)) {
      return res.status(400).json({ message: "Invalid expoId or peerUserId" });
    }

    const messages = await Message.find({
      expoId,
      chatType: "neighbour",
      $or: [
        { senderId: req.user.id, receiverId: peerUserId },
        { senderId: peerUserId, receiverId: req.user.id }
      ]
    }).sort({ createdAt: 1 });

    res.status(200).json({ count: messages.length, messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. EXHIBITOR <-> NEIGHBOUR: Send a message
router.post("/neighbour/:expoId/:peerUserId", verifyToken, async (req, res) => {
  try {
    const { expoId, peerUserId } = req.params;
    const { message, senderBoothId, receiverBoothId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId) || !mongoose.Types.ObjectId.isValid(peerUserId)) {
      return res.status(400).json({ message: "Invalid expoId or peerUserId" });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const doc = new Message({
      expoId,
      senderId: req.user.id,
      senderRole: req.user.role,
      chatType: "neighbour",
      receiverId: peerUserId,
      senderBoothId: senderBoothId || null,
      receiverBoothId: receiverBoothId || null,
      message: message.trim()
    });

    await doc.save();
    res.status(201).json({ message: "Message sent to neighbour", data: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;