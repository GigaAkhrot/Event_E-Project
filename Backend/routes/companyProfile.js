const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const CompanyProfile = require("../models/CompanyProfile");

const router = express.Router();

const JWT_SECRET =
  process.env.JWT_SECRET || "change-this-secret-in-env";

const ALLOWED_STATUSES = ["Pending", "Approved", "Rejected"];
const PROFILE_FIELDS = [
  "companyName",
  "contactPerson",
  "phone",
  "companyEmail",
  "address",
  "website",
  "industry",
  "description",
];

function decodeAuthToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { error: "Please login first", status: 401 };
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    return { decoded };
  } catch {
    return { error: "Invalid or expired token", status: 401 };
  }
}

function verifyToken(req, res, next) {
  const { decoded, error, status } = decodeAuthToken(req);
  if (error) {
    return res.status(status).json({
      success: false,
      message: error,
    });
  }

  if (decoded.role !== "exhibitor") {
    return res.status(403).json({
      success: false,
      message: "Only exhibitors can access this feature",
    });
  }

  req.user = decoded;
  next();
}

function verifyAdmin(req, res, next) {
  const { decoded, error, status } = decodeAuthToken(req);
  if (error) {
    return res.status(status).json({
      success: false,
      message: error,
    });
  }

  if (decoded.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }

  req.user = decoded;
  next();
}

function pickProfileFields(body = {}) {
  const result = {};
  PROFILE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) {
      result[field] =
        typeof body[field] === "string" ? body[field].trim() : body[field];
    }
  });
  return result;
}

// ==========================================
// ADMIN ROUTES: Show & Manage All Companies
// ==========================================

// ADMIN: GET ALL COMPANY PROFILES
router.get("/all", verifyAdmin, async (req, res) => {
  try {
    const filter = {};

    if (req.query.status && String(req.query.status).trim() !== "All") {
      filter.status = String(req.query.status).trim();
    }

    if (req.query.industry && String(req.query.industry).trim()) {
      filter.industry = String(req.query.industry).trim();
    }

    if (req.query.search && String(req.query.search).trim()) {
      const escaped = String(req.query.search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { companyName: regex },
        { contactPerson: regex },
        { companyEmail: regex },
        { industry: regex },
      ];
    }

    const [companies, totalCount] = await Promise.all([
      CompanyProfile.find(filter)
        .populate("user", "name email role")
        .sort({ createdAt: -1 })
        .lean(),
      CompanyProfile.countDocuments({}),
    ]);

    res.status(200).json({
      success: true,
      count: companies.length,
      totalCount,
      companies,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ADMIN: UPDATE COMPANY STATUS (Pending / Approved / Rejected)
router.patch("/all/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company profile ID",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Pending, Approved, or Rejected",
      });
    }

    const company = await CompanyProfile.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true, runValidators: true }
    )
      .populate("user", "name email role")
      .lean();

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Company status updated to ${status}`,
      company,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ADMIN: DELETE A COMPANY PROFILE BY ID
router.delete("/all/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company profile ID",
      });
    }

    const deleted = await CompanyProfile.findByIdAndDelete(id)
      .select("_id")
      .lean();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Company profile deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// EXHIBITOR ROUTES: Own Company Profile CRUD
// ==========================================

// CREATE COMPANY PROFILE
router.post("/", verifyToken, async (req, res) => {
  try {
    const existingProfile = await CompanyProfile.findOne({
      user: req.user.id,
    })
      .select("_id")
      .lean();

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Company profile already exists",
      });
    }

    const payload = {
      ...pickProfileFields(req.body),
      user: req.user.id,
    };

    const profile = await CompanyProfile.create(payload);

    res.status(201).json({
      success: true,
      message: "Company profile created successfully",
      profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET MY COMPANY PROFILE
router.get("/my-profile", verifyToken, async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({
      user: req.user.id,
    }).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE MY COMPANY PROFILE
router.put("/my-profile", verifyToken, async (req, res) => {
  try {
    const updates = pickProfileFields(req.body);

    const profile = await CompanyProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Company profile updated successfully",
      profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE MY COMPANY PROFILE
router.delete("/my-profile", verifyToken, async (req, res) => {
  try {
    const profile = await CompanyProfile.findOneAndDelete({
      user: req.user.id,
    })
      .select("_id")
      .lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Company profile deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;