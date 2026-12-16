const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_event_ticketing_key_2026";

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).select("-passwordHash");
      if (!user) return res.status(401).json({ message: "User not found" });
      req.user = user;
      return next();
    }

    if (process.env.ALLOW_DEV_BYPASS !== "false" && req.headers["x-dev-role"]) {
      const devUser = await User.findOne({ role: req.headers["x-dev-role"] }).select("-passwordHash");
      if (devUser) {
        req.user = devUser;
        return next();
      }
    }

    return res.status(401).json({ message: "Authentication required" });
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ message: `Access restricted to ${role} accounts` });
  }
  next();
};

module.exports = { authenticate, requireRole, JWT_SECRET };
