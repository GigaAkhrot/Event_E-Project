
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const CompanyProfile = require("../models/CompanyProfile");

const router = express.Router();

const JWT_SECRET =
  process.env.JWT_SECRET || "change-this-secret-in-env";

// Check logged-in user
function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first"
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== "exhibitor") {
      return res.status(403).json({
        success: false,
        message: "Only exhibitors can access this feature"
      });
    }

    req.user = decoded;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
}

// CREATE COMPANY PROFILE
router.post("/", verifyToken, async (req, res) => {
  try {
    const existingProfile = await CompanyProfile.findOne({
      user: req.user.id
    });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Company profile already exists"
      });
    }

    const profile = await CompanyProfile.create({
      ...req.body,
      user: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Company profile created successfully",
      profile
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET MY COMPANY PROFILE
router.get("/my-profile", verifyToken, async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({
      user: req.user.id
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found"
      });
    }

    res.status(200).json({
      success: true,
      profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// UPDATE MY COMPANY PROFILE
router.put("/my-profile", verifyToken, async (req, res) => {
  try {
    const allowedFields = [
      "companyName",
      "contactPerson",
      "phone",
      "companyEmail",
      "address",
      "website",
      "industry",
      "description"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const profile = await CompanyProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Company profile updated successfully",
      profile
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE MY COMPANY PROFILE
router.delete("/my-profile", verifyToken, async (req, res) => {
  try {
    const profile = await CompanyProfile.findOneAndDelete({
      user: req.user.id
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Company profile deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
