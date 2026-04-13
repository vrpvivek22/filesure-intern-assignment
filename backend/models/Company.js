const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    cin: {
      type: String,
      default: null,
    },
    company_name: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      default: "Unknown",
    },
    incorporation_date: {
      type: Date,
      default: null,
    },
    state: {
      type: String,
      default: null,
    },
    director_1: {
      type: String,
      default: null,
    },
    director_2: {
      type: String,
      default: null,
    },
    paid_up_capital: {
      type: Number,
      default: null,
    },
    last_filing_date: {
      type: Date,
      default: null,
    },
    email: {
      type: String,
      default: null,
    },
    email_valid: {
      type: Boolean,
      default: true,
    },
    ingested_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Company", companySchema, "company_records");