const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { jwtSecret, cookieName } = require("../config/index");

async function authMiddleware(req, res, next) {
  try {
    let token = null;

    // ✅ 1. Check Bearer token in Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    // ✅ 2. Check token in cookies (for browser auth)
    if (!token && req.cookies && req.cookies[cookieName]) {
      token = req.cookies[cookieName];
    }

    // ✅ 3. If still no token, reject
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // ✅ 4. Verify token
    const payload = jwt.verify(token, jwtSecret);
    if (!payload || !payload.id)
      return res.status(401).json({ message: "Invalid token" });

    // ✅ 5. Find user from DB
    const user = await User.findById(payload.id).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });

    // ✅ 6. Attach user to request object for routes
    req.user = user;
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    return res
      .status(401)
      .json({ message: "Unauthorized - Invalid or expired token" });
  }
}

module.exports = authMiddleware;
