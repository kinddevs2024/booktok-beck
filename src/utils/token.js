const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

function generateAccessToken(payload) {
  return jwt.sign(payload, env.auth.accessSecret, {
    expiresIn: env.auth.accessExpiresIn,
    issuer: env.auth.issuer,
  });
}

function generateRefreshToken(payload) {
  return jwt.sign(payload, env.auth.refreshSecret, {
    expiresIn: env.auth.refreshExpiresIn,
    issuer: env.auth.issuer,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.auth.accessSecret, { issuer: env.auth.issuer });
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.auth.refreshSecret, { issuer: env.auth.issuer });
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
};
