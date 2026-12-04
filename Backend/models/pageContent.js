
const mongoose = require("mongoose");

const pageContentSchema = new mongoose.Schema(
  {
    page: {
      type: String,
      required: true,
      enum: ["home", "about"],
      unique: true
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

const PageContent = mongoose.model("PageContent", pageContentSchema);

module.exports = PageContent;
