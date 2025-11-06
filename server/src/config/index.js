const dotenv = require("dotenv");
dotenv.config();

module.exports = {
  // ----------------------
  // App + Database
  // ----------------------
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI,
  nodeEnv: process.env.NODE_ENV || "development",

  // ----------------------
  // Authentication
  // ----------------------
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: process.env.COOKIE_NAME || "collab_token",

  // ----------------------
  // Gemini AI Integration
  // ----------------------
  geminiKey: process.env.GEMINI_API_KEY,
  // Default fallback ensures correct Google Gemini base URL if not provided
  geminiBase:
    process.env.GEMINI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest",

  // ----------------------
  // Client + Rate Limit
  // ----------------------
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  rateWindow: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  rateMax: Number(process.env.RATE_LIMIT_MAX || 100),

  // ----------------------
  // Document Sharing
  // ----------------------
  shareSecret: process.env.SHARE_TOKEN_SECRET || "share_secret",
};
