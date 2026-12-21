const express = require("express");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const router = express.Router();

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  "843588612403-pobsl3p9klm5ojf9flio16hvmg7it8hc.apps.googleusercontent.com";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// Apne existing User model ka path yahan adjust karein (agar hai to)
// const User = require("../models/User");

router.post("/google", async (req, res) => {
  try {
    const { credential, role = "attendee" } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required." });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({ message: "Google email is not verified." });
    }

    // Yahan apne DB model se user find/create karein; abhi ke liye basic user object:
    const user = {
      id: payload.sub,
      name: payload.name || payload.email.split("@")[0],
      email: payload.email,
      role: role === "exhibitor" ? "exhibitor" : "attendee",
    };

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    return res.json({ token, user });
  } catch (err) {
    return res.status(401).json({ message: "Invalid Google token." });
  }
});

module.exports = router;