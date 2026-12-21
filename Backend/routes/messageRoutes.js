const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Message = require("../models/Message");
const Booth = require("../models/booth");
require("../models/Auth/register");
const User = mongoose.models.User || mongoose.model("User");
const { verifyToken, checkRole } = require("./authMiddleware");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "erum24085@gmail.com",
    pass: "jnyg ezry cbih cjvb",
  },
});

// 1. EXHIBITOR: List other booths / neighbours in the same expo
router.get("/neighbours/:expoId", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const booths = await Booth.find({
      expoId,
      exhibitorId: { $nin: [null, req.user.id] },
    }).populate("exhibitorId", "name email companyName");

    const neighbours = booths.map((b) => ({
      boothId: b._id,
      boothNumber: b.boothNumber || b.title || b.name || "",
      zone: b.zone || "",
      exhibitor: b.exhibitorId,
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

    if (!mongoose.Types.ObjectId.isValid(targetExhibitorId)) {
      return res.status(400).json({ message: "Invalid exhibitorId" });
    }

    const messages = await Message.find({
      expoId,
      chatType: "admin",
      $or: [{ senderId: targetExhibitorId }, { receiverId: targetExhibitorId }],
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
    if (req.user.role === "admin" && (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId))) {
      return res.status(400).json({ message: "Valid receiverId (exhibitor) is required for admin" });
    }

    const doc = new Message({
      expoId,
      senderId: req.user.id,
      senderRole: req.user.role,
      chatType: "admin",
      receiverId: req.user.role === "admin" ? receiverId : null,
      senderBoothId: senderBoothId || null,
      message: message.trim(),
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
        { senderId: peerUserId, receiverId: req.user.id },
      ],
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
      message: message.trim(),
    });

    await doc.save();
    res.status(201).json({ message: "Message sent to neighbour", data: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. ATTENDEE: List exhibitors with booths in the expo
router.get("/exhibitors/:expoId", verifyToken, checkRole(["attendee"]), async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const booths = await Booth.find({
      expoId,
      exhibitorId: { $ne: null },
    }).populate("exhibitorId", "name email role");

    const exhibitors = booths.map((b) => ({
      boothId: b._id,
      boothNumber: b.boothNumber || b.title || b.name || "",
      zone: b.zone || "",
      exhibitor: b.exhibitorId,
    }));

    res.status(200).json({ count: exhibitors.length, exhibitors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. ATTENDEE <-> EXHIBITOR: Get chat history
router.get("/attendee/:expoId/:peerUserId", verifyToken, async (req, res) => {
  try {
    const { expoId, peerUserId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId) || !mongoose.Types.ObjectId.isValid(peerUserId)) {
      return res.status(400).json({ message: "Invalid expoId or peerUserId" });
    }

    const messages = await Message.find({
      expoId,
      chatType: "attendee",
      $or: [
        { senderId: req.user.id, receiverId: peerUserId },
        { senderId: peerUserId, receiverId: req.user.id },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json({ count: messages.length, messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. ATTENDEE <-> EXHIBITOR: Send chat message (+ optional email to exhibitor)
router.post("/attendee/:expoId/:peerUserId", verifyToken, async (req, res) => {
  try {
    const { expoId, peerUserId } = req.params;
    const { message, subject, senderBoothId, receiverBoothId, sendEmail } = req.body;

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
      chatType: "attendee",
      receiverId: peerUserId,
      senderBoothId: senderBoothId || null,
      receiverBoothId: receiverBoothId || null,
      subject: subject ? subject.trim() : "",
      message: message.trim(),
    });

    await doc.save();

    let emailSent = false;
    if (sendEmail && req.user.role === "attendee") {
      const [exhibitor, attendee] = await Promise.all([
        User.findById(peerUserId).select("name email"),
        User.findById(req.user.id).select("name email"),
      ]);

      if (exhibitor && exhibitor.email) {
        await transporter.sendMail({
          from: "erum24085@gmail.com",
          to: exhibitor.email,
          replyTo: attendee?.email || undefined,
          subject: subject?.trim() || `New Message from Attendee ${attendee?.name || ""}`.trim(),
          text: `From: ${attendee?.name || "Attendee"} (${attendee?.email || "N/A"})\n\n${message.trim()}`,
        });
        emailSent = true;
      }
    }

    res.status(201).json({
      message: emailSent ? "Message sent via chat and email" : "Message sent",
      emailSent,
      data: doc,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9. ADMIN: All exhibitor <-> admin conversations (Inbox)
router.get("/admin-inbox", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const filter = { chatType: "admin" };
    if (req.query.expoId && mongoose.Types.ObjectId.isValid(req.query.expoId)) {
      filter.expoId = req.query.expoId;
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .populate("expoId", "title location")
      .populate("senderId", "name email role")
      .populate("receiverId", "name email role");

    const map = new Map();

    for (const m of messages) {
      const exhibitor = m.senderRole === "exhibitor" ? m.senderId : m.receiverId;
      if (!exhibitor || !m.expoId) continue;

      const key = `${m.expoId._id}_${exhibitor._id}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          expoId: m.expoId._id,
          expoTitle: m.expoId.title,
          exhibitorId: exhibitor._id,
          exhibitorName: exhibitor.name || "Exhibitor",
          exhibitorEmail: exhibitor.email || "",
          lastMessage: m.message,
          lastSenderRole: m.senderRole,
          lastMessageAt: m.createdAt,
          totalMessages: 1,
        });
      } else {
        map.get(key).totalMessages += 1;
      }
    }

    const conversations = Array.from(map.values()).sort(
      (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
    );

    res.status(200).json({ count: conversations.length, conversations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 10. EXHIBITOR: All Admin, Attendee & Neighbour conversations (Inbox)
router.get("/exhibitor-inbox", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const exhibitorId = new mongoose.Types.ObjectId(req.user.id);
    const filter = {
      $or: [{ senderId: exhibitorId }, { receiverId: exhibitorId }],
    };

    if (req.query.expoId && mongoose.Types.ObjectId.isValid(req.query.expoId)) {
      filter.expoId = new mongoose.Types.ObjectId(req.query.expoId);
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .populate("expoId", "title location")
      .populate("senderId", "name email role")
      .populate("receiverId", "name email role")
      .lean();

    const map = new Map();

    for (const m of messages) {
      if (!m.expoId) continue;

      const expoId = String(m.expoId._id);
      const expoTitle = m.expoId.title || "Exhibition";
      const chatType = m.chatType || "admin";
      const isMine = String(m.senderId?._id || m.senderId || "") === String(req.user.id);
      const peer = isMine ? m.receiverId : m.senderId;
      const peerId = String(peer?._id || peer || "");

      const key =
        chatType === "admin"
          ? `admin-${expoId}`
          : `${chatType}-${expoId}-${peerId}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          chatType,
          expoId,
          expoTitle,
          peerId: chatType === "admin" ? "" : peerId,
          peerName:
            chatType === "admin"
              ? "EventSphere Admin"
              : peer?.name || (chatType === "attendee" ? "Attendee" : "Exhibitor"),
          peerEmail:
            chatType === "admin" ? "Organizer Support" : peer?.email || "",
          lastMessage: m.message || "",
          lastSenderRole: m.senderRole,
          updatedAt: m.createdAt,
          unreadCount: 0,
        });
      }
    }

    const threads = Array.from(map.values()).sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );

    res.status(200).json({ count: threads.length, threads });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;s