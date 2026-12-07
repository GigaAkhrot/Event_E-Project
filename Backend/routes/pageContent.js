
const express = require("express");
const PageContent = require("../models/pageContent");

const router = express.Router();

// GET PAGE CONTENT
router.get("/:page", async (req, res) => {
  try {
    const pageContent = await PageContent.findOne({
      page: req.params.page
    });

    if (!pageContent) {
      return res.status(404).json({
        success: false,
        message: "Page content not found"
      });
    }

    res.status(200).json({
      success: true,
      pageContent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// CREATE OR UPDATE PAGE CONTENT
router.put("/:page", async (req, res) => {
  try {
    const page = req.params.page;

    if (!["home", "about"].includes(page)) {
      return res.status(400).json({
        success: false,
        message: "Invalid page name"
      });
    }

    const pageContent = await PageContent.findOneAndUpdate(
      { page },
      { page, content: req.body.content },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Page content saved successfully",
      pageContent
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
