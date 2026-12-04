require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const registerRoutes = require("./routes/register");
  const expoRoutes = require("./routes/expo");
const loginRoutes = require("./routes/login");

const app = express();

app.use(cors());
app.use(express.json());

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



app.use("/register", registerRoutes);
app.use("/", loginRoutes);
app.use("/expos", expoRoutes);



// Server
const PORT = 5000;


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});