const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/eventsphere";

const AUTH_CONFIG = {
  CLIENT_URL: "http://localhost:5173",
  SMTP_HOST: "smtp.gmail.com",
  SMTP_PORT: 587,
  SMTP_USER: "erum24085@gmail.com",
  SMTP_PASS: "your_gmail_app_password",
  EMAIL_FROM: '"Event Sphere" <erum24085@gmail.com>',
};

// Export before requiring routes so circular require gets AUTH_CONFIG
module.exports.AUTH_CONFIG = AUTH_CONFIG;

app.use(cors());
app.use(express.json());

// Existing routes
app.use("/register", require("./routes/register"));

// Exhibition routes
app.use("/expos", require("./routes/expo"));
app.use("/booth", require("./routes/boothRoutes"));

// Forgot & Reset password routes (matches /forgot-password and /reset-password/:token)
app.use("/", require("./routes/passwordReset"));

// 404 handler MUST stay after all routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });