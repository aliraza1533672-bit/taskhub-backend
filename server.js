require("dotenv").config();

const express = require("express");
const cors = require("cors");
const os = require("os");
const pool = require("./src/db");
const taskRoutes = require("./src/routes/tasks");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();

app.use(express.json());

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const error = new Error("Origin not allowed by CORS");
    error.statusCode = 403;
    return callback(error);
  }
}));

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected",
      hostname: os.hostname()
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Database connection failed"
    });
  }
});

app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Welcome to TaskHub API" });
});

app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server only when this file is run directly.
// This allows automated tests to import the app without starting another server.
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log("TaskHub API running on port " + PORT);
  });
}

module.exports = app;
