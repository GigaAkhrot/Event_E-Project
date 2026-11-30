
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", require("./routes/login"));
// MongoDB Connection
mongoose.connect("mongodb+srv://zaha:zaha@cluster0.swpubmf.mongodb.net/Event")
  .then(() => {
    console.log("MongoDB Connected Successfully!");
  })
  .catch((error) => {
    console.log("MongoDB Error:", error.message);
  });

// Test API
app.get("/", (req, res) => {
  res.send("Event Sphere Backend Running!");
});

// Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
