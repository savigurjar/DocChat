const jwt = require("jsonwebtoken");
const User = require("../models/users");
const redisClient = require("../config/redis");

const JWT_ERRORS = ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"];

const unauthorized = (message) => Object.assign(new Error(message), { status: 401 });

// Verifies the auth cookie and returns the user document.
// Throws an error with status 401 for any authentication failure.
const authenticate = async (req) => {
  const { token } = req.cookies || {};
  if (!token) throw unauthorized("Token is missing");

  const payload = jwt.verify(token, process.env.JWT_KEY);
  if (!payload._id) throw unauthorized("Invalid token payload");

  // Blocklist of logged-out tokens. If Redis is down the check is skipped (and logged)
  // so an outage does not lock out every request.
  if (redisClient.isReady) {
    try {
      const isBlocked = await redisClient.exists(`token:${token}`);
      if (isBlocked) throw unauthorized("Token has been revoked");
    } catch (err) {
      if (err.status === 401) throw err;
      console.error("Redis blocklist check failed:", err.message);
    }
  }

  const user = await User.findById(payload._id);
  if (!user) throw unauthorized("User not found");

  return user;
};

const sendAuthError = (res, err) => {
  const status = err.status || (JWT_ERRORS.includes(err.name) ? 401 : 500);
  if (status === 500) console.error("Auth middleware error:", err.message);

  return res.status(status).json({
    message: status === 401 ? "Unauthorized" : "Internal server error",
  });
};

module.exports = { authenticate, sendAuthError };
