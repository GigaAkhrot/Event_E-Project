const crypto = require("crypto");
const express = require("express");
const nodemailer = require("nodemailer");
const { User } = require("../models/Auth/register");

const router = express.Router();

function getAuthConfig() {
  // Circular dependency avoid karne ke liye function ke andar require kiya gaya hai
  const { AUTH_CONFIG } = require("../index");
  return AUTH_CONFIG;
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: Number(config.SMTP_PORT || 587),
    secure: Number(config.SMTP_PORT) === 465,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    },
  });
}

// POST /api/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const config = getAuthConfig();

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If that email is registered, a reset link has been sent.",
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${config.CLIENT_URL}/reset-password/${rawToken}`;

    const transporter = createTransporter(config);
    await transporter.sendMail({
      from: config.EMAIL_FROM,
      to: user.email,
      subject: "Reset Your Password",
      text: `Reset your password (valid for 15 minutes): ${resetUrl}`,
      html: `
        <p>Hello ${user.name},</p>
        <p>Click the link below to reset your password. This link expires in 15 minutes:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Could not send reset email" });
  }
});

// POST /api/reset-password/:token
router.post("/reset-password/:token", async (req, res) => {
   res.send("Reset Password Page");
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Reset token is invalid or has expired" });
    }

    user.password = password; // pre("save") hook password hash karega
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successful. You can now log in.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Could not reset password" });
  }
});

module.exports = router;