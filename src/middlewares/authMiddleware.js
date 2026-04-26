const ApiError = require("../utils/apiError");
const { verifyAccessToken } = require("../utils/token");
const User = require("../models/User");

async function authMiddleware(req, _res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return next(new ApiError(401, "Authentication required"));
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select("-passwordHash");

    if (!user) {
      return next(new ApiError(401, "Invalid token user"));
    }

    req.user = user;
    req.auth = payload;
    next();
  } catch (error) {
    next(new ApiError(401, "Invalid or expired token"));
  }
}

function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== "admin") {
    return next(new ApiError(403, "Admin access required"));
  }
  next();
}

module.exports = {
  authMiddleware,
  requireAdmin,
};
