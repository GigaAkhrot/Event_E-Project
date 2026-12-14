const express = require("express");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { User, ALLOWED_ROLES } = require("../models/Auth/register");

const router = express.Router();

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || "YOUR_GOOGLE_WEB_CLIENT_ID.apps.googleusercontent.com";
const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret-in-env";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// POST /auth/google
router.post("/google", async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential) {
      return res.status(400).json({ message: "Google credential token is required" });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(401).json({ message: "Invalid Google token payload" });
    }

    const normalizedEmail = String(payload.email).toLowerCase().trim();
    const googleName = (payload.name || normalizedEmail.split("@")[0]).trim();

    // Admin role self-selection block karein taake koi public request se admin na ban sake
    const requestedRole = role ? String(role).toLowerCase().trim() : "attendee";
    const safeRole =
      ALLOWED_ROLES.includes(requestedRole) && requestedRole !== "admin"
        ? requestedRole
        : "attendee";

    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: googleName,
        email: normalizedEmail,
        authProvider: "google",
        googleId: payload.sub,
        role: safeRole,
        isVerified: Boolean(payload.email_verified),
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      if (payload.email_verified) user.isVerified = true;
      await user.save();
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      message: "Google login successful",
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    console.error("Google auth error:", err);
    return res.status(401).json({ message: "Google authentication failed" });
  }
});

module.exports = router;