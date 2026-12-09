const express = require("express");
const mongoose = require("mongoose");
const Expo = require("../models/Auth/expo");
const router = express.Router();

// CREATE EXPO
router.post("/", async (req, res) => {
  try {
    const expo = await Expo.create(req.body);

    res.status(201).json({
      success: true,
      message: "Expo created successfully",
      expo
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET ALL EXPOS
router.get("/", async (req, res) => {
  try {
    // '-image' lagane se heavy Base64 image data nahi aayega, baaqi sara data foran load hoga
    const expos = await Expo.find().select("-image").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      expos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// GET SINGLE EXPO
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Expo ID"
      });
    }

    const expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: "Expo not found"
      });
    }

    res.status(200).json({
      success: true,
      expo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// UPDATE EXPO
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Expo ID"
      });
    }

    const expo = await Expo.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: "Expo not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expo updated successfully",
      expo
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE EXPO
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Expo ID"
      });
    }

    const expo = await Expo.findByIdAndDelete(req.params.id);

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: "Expo not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expo deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
