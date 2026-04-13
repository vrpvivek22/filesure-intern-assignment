require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const companiesRouter = require("./routes/companies");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/filesure";


app.use(cors({
  origin: "*"
}));

app.use(express.json());


// CONNECT TO MONGODB
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB:", MONGO_URI);
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

mongoose.connection.on("disconnected", () => {
  console.warn("⚠️  MongoDB disconnected. Reconnecting...");
});


// ROUTES

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FileSure API is running 🚀",
    endpoints: {
      all_companies: "GET /companies?page=1&limit=10",
      filter_companies: "GET /companies?status=Active&state=Maharashtra",
      summary: "GET /companies/summary",
      single_company: "GET /companies/:id",
    },
  });
});

app.use("/companies", companiesRouter);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route '${req.originalUrl}' not found.`,
  });
});

// GLOBAL ERROR HANDLER

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({
    success: false,
    message: "An unexpected error occurred.",
    error: err.message,
  });
});


// START SERVER

app.listen(PORT, () => {
  console.log(`\n🚀 FileSure API running at http://localhost:${PORT}`);
  console.log(`   Try: http://localhost:${PORT}/companies\n`);
});
