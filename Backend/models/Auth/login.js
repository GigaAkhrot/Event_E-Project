
const mongoose = require("mongoose");

const loginSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    token: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Login = mongoose.model("Login", loginSchema);

module.exports = Login;
