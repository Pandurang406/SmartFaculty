// config/db.js
// Connects to MongoDB. If USE_JSON_STORAGE=true in .env, skips MongoDB.

const mongoose = require("mongoose");

const connectDB = async () => {
  // If using JSON file storage, skip MongoDB connection
  if (process.env.USE_JSON_STORAGE === "true") {
    console.log("📁 Using JSON file storage (no MongoDB needed)");
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`🚀 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    console.log("💡 Tip: Set USE_JSON_STORAGE=true in .env to use file storage instead");
    process.exit(1); // Stop server if DB fails
  }
};

module.exports = connectDB;
