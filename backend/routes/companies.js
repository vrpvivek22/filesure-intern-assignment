const express = require("express");
const router = express.Router();
const Company = require("../models/Company");

router.get("/", async (req, res) => {
  try {
    const { status, state, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (status) {
      filter.status = { $regex: new RegExp(`^${status}$`, "i") };
    }

    if (state) {
      filter.state = { $regex: new RegExp(`^${state}$`, "i") };
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10)); 
    const skip = (pageNum - 1) * limitNum;

    const [total, companies] = await Promise.all([
      Company.countDocuments(filter),
      Company.find(filter)
        .sort({ company_name: 1 })
        .skip(skip)
        .limit(limitNum)
        .select("-__v -ingested_at"),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
      },
      data: companies,
    });
  } catch (err) {
    console.error("Error in GET /companies:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch companies. Please try again.",
      error: err.message,
    });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const summary = await Company.aggregate([
      {
        $group: {
          _id: "$status",     
          count: { $sum: 1 }, 
        },
      },
      {
        $sort: { count: -1 }, 
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ]);

    const total = await Company.countDocuments();

    res.json({
      success: true,
      total,
      data: summary,
    });
  } catch (err) {
    console.error("Error in GET /companies/summary:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch summary. Please try again.",
      error: err.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).select("-__v");

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found.",
      });
    }

    res.json({
      success: true,
      data: company,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID format.",
      });
    }

    console.error("Error in GET /companies/:id:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch company. Please try again.",
      error: err.message,
    });
  }
});


module.exports = router;
