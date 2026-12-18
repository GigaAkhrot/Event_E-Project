const crypto = require("crypto");
const express = require("express");
const nodemailer = require("nodemailer");
const { User } = require("../models/Auth/register");

const router = express.Router();

function getAuthConfig() {
  const indexModule = require("../index");
  return indexModule.AUTH_CONFIG || {};
}

function createTransporter(config) {
  const port = Number(config.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: config.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    },
  });
}

async function handleForgotPassword(req, res) {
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
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = (config.CLIENT_URL || "http://localhost:5173").replace(
      /\/+$/,
      ""
    );
    const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

    const transporter = createTransporter(config);
    await transporter.sendMail({
      from: config.EMAIL_FROM || config.SMTP_USER,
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
}

async function handleResetPassword(req, res) {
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
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or has expired",
      });
    }

    user.password = password;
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
}

router.post("/forgot-password", handleForgotPassword);
router.post("/reset-password/:token", handleResetPassword);

module.exports = router;