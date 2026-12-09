const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Booth = require("../models/booth");
const Expo = require("../models/Auth/expo");
const { verifyToken, checkRole } = require("./authMiddleware");

// 1. ADMIN: Single booth create karein (Floor plan editor)
router.post("/create", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { expoId, boothNumber, zone, size, price, coordinates, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const expoExists = await Expo.findById(expoId);
    if (!expoExists) {
      return res.status(404).json({ message: "Expo not found" });
    }

    const booth = new Booth({
      expoId,
      boothNumber,
      zone,
      size,
      price,
      coordinates,
      status: status || "available"
    });

    await booth.save();
    res.status(201).json({ message: "Booth created successfully", booth });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Is expo mein yeh boothNumber ya grid coordinate (row/col) pehle se maujood hai"
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. ADMIN: Ek sath multiple booths create karein (Fast floor plan setup)
router.post("/bulk-create", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { expoId, booths } = req.body;

    if (!mongoose.Types.ObjectId.isValid(expoId) || !Array.isArray(booths) || booths.length === 0) {
      return res.status(400).json({ message: "Valid expoId aur booths array zaroori hai" });
    }

    const expoExists = await Expo.findById(expoId);
    if (!expoExists) {
      return res.status(404).json({ message: "Expo not found" });
    }

    const docs = booths.map((b) => ({
      expoId,
      boothNumber: b.boothNumber,
      zone: b.zone || "Standard",
      size: b.size || "10x10 ft",
      price: b.price,
      coordinates: b.coordinates,
      status: b.status || "available"
    }));

    const created = await Booth.insertMany(docs, { ordered: false });
    res.status(201).json({
      message: `${created.length} booths created successfully`,
      booths: created
    });
  } catch (err) {
    if (err.code === 11000 || err.writeErrors) {
      return res.status(409).json({
        message: "Kuch booths duplicate boothNumber ya row/col ki wajah se skip huay",
        insertedCount: err.insertedDocs?.length || 0
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 3. FLOOR PLAN: Kisi expo ke saare booths dekhein (Bina heavy images ke)
router.get("/expo/:expoId", async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(expoId)) {
      return res.status(400).json({ message: "Invalid expoId" });
    }

    const filter = { expoId };
    if (req.query.zone) filter.zone = req.query.zone;
    if (req.query.status) filter.status = req.query.status;

    const booths = await Booth.find(filter)
      .select(
        "expoId boothNumber zone size price coordinates status exhibitorId boothDetails.companyName"
      )
      .populate("exhibitorId", "name email")
      .sort({ "coordinates.row": 1, "coordinates.col": 1 });

    res.status(200).json({ count: booths.length, booths });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. ADMIN: Booth ki size, price, zone, coordinates ya status update karein
router.put("/:boothId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const allowedFields = ["boothNumber", "zone", "size", "price", "coordinates", "status"];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    // Agar admin status wapas 'available' kar raha hai toh exhibitor data clear karein
    if (updates.status === "available") {
      updates.exhibitorId = null;
      updates.boothDetails = {
        companyName: "",
        companyLogo: "",
        boothBanner: "",
        description: "",
        productsOrServices: [],
        staff: []
      };
    }

    const updatedBooth = await Booth.findByIdAndUpdate(
      boothId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedBooth) {
      return res.status(404).json({ message: "Booth not found" });
    }

    res.status(200).json({ message: "Booth updated successfully", booth: updatedBooth });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Duplicate boothNumber ya row/col conflict"
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 5. ADMIN: Booth delete karein (Booked/reserved booth ko pehle release/check karein)
router.delete("/:boothId", verifyToken, checkRole(["admin"]), async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const booth = await Booth.findById(boothId);
    if (!booth) {
      return res.status(404).json({ message: "Booth not found" });
    }

    if (booth.status === "booked" || booth.status === "reserved") {
      return res.status(400).json({
        message: "Is booth par active booking/reservation hai. Pehle status 'available' karein"
      });
    }

    await Booth.findByIdAndDelete(boothId);
    res.status(200).json({ message: "Booth deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// ==========================================
// EXHIBITOR ROUTES
// ==========================================

// 1. EXHIBITOR: Apne reserved/booked booths ki list aur full details dekhein
router.get("/my-booths", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const myBooths = await Booth.find({ exhibitorId: req.user.id })
      .populate("expoId", "title location startDate endDate status")
      .sort({ updatedAt: -1 });

    res.status(200).json({ count: myBooths.length, booths: myBooths });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. EXHIBITOR: Kisi ek booth ki complete details (products, staff, images) load karein
router.get("/single/:boothId", async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const booth = await Booth.findById(boothId)
      .populate("expoId", "title location startDate endDate")
      .populate("exhibitorId", "name email");

    if (!booth) {
      return res.status(404).json({ message: "Booth not found" });
    }

    res.status(200).json({ booth });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. EXHIBITOR: Available booth select aur reserve karein
router.post("/reserve/:boothId", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const booth = await Booth.findById(boothId).populate("expoId", "registrationOpen status");
    if (!booth) {
      return res.status(404).json({ message: "Booth not found" });
    }

    // Check karein ke expo ki registration open hai ya nahi
    if (booth.expoId && booth.expoId.registrationOpen === false) {
      return res.status(400).json({ message: "Is expo ke liye booth registration abhi band hai" });
    }

    // Atomic update taake do exhibitors ek hi waqt par same booth book na kar sakein
    const reservedBooth = await Booth.findOneAndUpdate(
      { _id: boothId, status: "available" },
      {
        $set: {
          status: "reserved",
          exhibitorId: req.user.id
        }
      },
      { new: true }
    );

    if (!reservedBooth) {
      return res.status(409).json({ message: "Yeh booth pehle se reserved ya booked hai" });
    }

    res.status(200).json({
      message: "Booth reserved successfully! Ab aap apni booth details add kar sakte hain.",
      booth: reservedBooth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. EXHIBITOR: Apne reserved booth ki details, products/services aur staff update karein
router.put("/details/:boothId", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const booth = await Booth.findOne({ _id: boothId, exhibitorId: req.user.id });
    if (!booth) {
      return res.status(403).json({ message: "Unauthorized ya yeh booth aapke naam par nahi hai" });
    }

    const { companyName, companyLogo, boothBanner, description, productsOrServices, staff } = req.body;

    if (companyName !== undefined) booth.boothDetails.companyName = companyName;
    if (companyLogo !== undefined) booth.boothDetails.companyLogo = companyLogo;
    if (boothBanner !== undefined) booth.boothDetails.boothBanner = boothBanner;
    if (description !== undefined) booth.boothDetails.description = description;
    if (Array.isArray(productsOrServices)) booth.boothDetails.productsOrServices = productsOrServices;
    if (Array.isArray(staff)) booth.boothDetails.staff = staff;

    await booth.save();

    res.status(200).json({
      message: "Booth details updated successfully",
      booth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. EXHIBITOR: Apni reservation cancel karein (Booth wapas available ho jayega)
router.delete("/cancel/:boothId", verifyToken, checkRole(["exhibitor"]), async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(boothId)) {
      return res.status(400).json({ message: "Invalid boothId" });
    }

    const booth = await Booth.findOne({ _id: boothId, exhibitorId: req.user.id });
    if (!booth) {
      return res.status(403).json({ message: "Unauthorized ya booth nahi mila" });
    }

    booth.status = "available";
    booth.exhibitorId = null;
    booth.boothDetails = {
      companyName: "",
      companyLogo: "",
      boothBanner: "",
      description: "",
      productsOrServices: [],
      staff: []
    };

    await booth.save();
    res.status(200).json({ message: "Reservation cancelled, booth is now available" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;