const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const path     = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection — use MONGO_URI env var in production
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/expenseDB";
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

// API routes
app.use("/api/auth",     require("./backend/routes/authRoutes"));
app.use("/api/expenses", require("./backend/routes/expenseRoutes"));
app.use("/api/settings", require("./backend/routes/settingsRoutes"));

// Serve React production build
const buildPath = path.resolve(__dirname, "frontend", "build");
app.use(express.static(buildPath));

// All non-API requests go to React app
app.get("*", (req, res) => {
  res.sendFile(path.resolve(__dirname, "frontend", "build", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
