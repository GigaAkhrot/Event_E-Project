require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const registerRoutes = require("./routes/register");
const expoRoutes = require("./routes/expo");
const loginRoutes = require("./routes/login");
const pageContentRoutes = require("./routes/pageContent");
const boothRoutes = require("./routes/boothRoutes");
const exhibitorApplicationRoutes = require("./routes/exhibitorApplicationRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const feedbackRoutes = require("./routes/feedback");
const entryRegistrationRoutes = require("./routes/entryRegistration");

// NEW ROUTES
const companyProfileRoutes = require("./routes/companyProfile");
const documentsRoutes = require("./routes/documents");
const messageRoutes = require("./routes/messageRoutes");
const googleAuthRoutes = require("./routes/googleAuth");
const passwordResetRoutes = require("./routes/passwordReset");
const analyticsRoutes = require("./routes/analytics");

const app = express();

// Body parsers & CORS — routes se PEHLE taake Base64 images (10mb) smoothly parse hon
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

const AUTH_CONFIG = {
  CLIENT_URL: "http://localhost:5173",
  SMTP_HOST: "https://gmail.com",
  SMTP_PORT: 587,
SMTP_USER: "erum24085@gmail.com",
  SMTP_PASS: "jnyg ezry cbih cjvb",
  EMAIL_FROM: '"Event Sphere" erum24085@gmail.com',
};

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://zaha:zaha@cluster0.swpubmf.mongodb.net/Event";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");
  })
  .catch((error) => {
    console.log("MongoDB Error:", error.message);
  });

// EXISTING ROUTES
app.use("/feedback", feedbackRoutes);
app.use("/register", registerRoutes);

// NEW ROUTES
app.use("/companyprofile", companyProfileRoutes);
console.log("Company Profile Route Mounted");
app.use("/documents", documentsRoutes);
app.use("/analytics", analyticsRoutes);
console.log("Analytics Route Mounted");
app.use("/entry-registration", entryRegistrationRoutes);
app.use("/expos", expoRoutes);
app.use("/pages", pageContentRoutes);
app.use("/messages", messageRoutes);
app.use("/booth", boothRoutes);
app.use("/schedule", scheduleRoutes);
app.use("/exhibitor-applications", exhibitorApplicationRoutes);
app.use("/auth", googleAuthRoutes);

// LOGIN & PASSWORD RESET ROUTES — keep after specific routes
app.use("/", loginRoutes);
app.use("/", passwordResetRoutes);

module.exports = { app, AUTH_CONFIG };

// SERVER
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});