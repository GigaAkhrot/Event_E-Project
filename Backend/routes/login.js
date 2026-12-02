const express = require("express");
const jwt = require("jsonwebtoken");
const { User } = require("../models/Auth/register");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret-in-env";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// POST /login (ya /api/login agar index.js mein "/api" par mount kiya hai)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Schema mein password par select: false hai, isliye +password explicitly select kiya gaya hai
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Agar unverified users ko login se rokna ho to neeche wali lines uncomment karein:
    // if (!user.isVerified) {
    //   return res.status(403).json({ message: "Please verify your email first" });
    // }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: user.toJSON(), // password, resetPasswordToken, aur resetPasswordExpires remove ho jayenge
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
});

module.exports = router;