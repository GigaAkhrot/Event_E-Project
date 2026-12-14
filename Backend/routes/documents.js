const express = require("express");
const jwt = require("jsonwebtoken");
const CompanyProfile = require("../models/CompanyProfile");

const router = express.Router();

const JWT_SECRET =
  process.env.JWT_SECRET || "change-this-secret-in-env";

// CHECK EXHIBITOR LOGIN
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
        message: "Only exhibitors can upload documents"
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.log("VERIFY ERROR:", error.name, error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
}

// UPLOAD DOCUMENT
router.post("/", verifyToken, async (req, res) => {
  try {
    const { originalName, mimeType, data } = req.body;

    if (!originalName || !mimeType || !data) {
      return res.status(400).json({
        success: false,
        message: "Document name, type and data are required"
      });
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        message: "Only PDF, JPG and PNG files are allowed"
      });
    }

    const base64Data = data.replace(/^data:[^;]+;base64,/, "");

    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64Data)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document data"
      });
    }

    const fileSize = Buffer.from(base64Data, "base64").length;

    if (fileSize === 0 || fileSize > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Document must be between 1 byte and 5 MB"
      });
    }

    const profile = await CompanyProfile.findOne({
      user: req.user.id
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Please create your company profile first"
      });
    }

    profile.documents.push({
      originalName,
      mimeType,
      data: base64Data
    });

    await profile.save();

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      document: profile.documents[profile.documents.length - 1]
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET MY DOCUMENTS
router.get("/", verifyToken, async (req, res) => {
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
      documents: profile.documents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE DOCUMENT
router.delete("/:documentId", verifyToken, async (req, res) => {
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

    const document = profile.documents.id(req.params.documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    document.deleteOne();
    await profile.save();

    res.status(200).json({
      success: true,
      message: "Document deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;