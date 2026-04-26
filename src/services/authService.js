const User = require("../models/User");
const AuthSession = require("../models/AuthSession");
const ApiError = require("../utils/apiError");
const { hashPassword, comparePassword } = require("../utils/password");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require("../utils/token");
const { getOrCreateSubscription } = require("./subscriptionService");

function parseExpiresToMs(expiresIn) {
  const match = String(expiresIn).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 30 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();

  const unitMap = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * unitMap[unit];
}

async function issueSessionTokens(user, meta) {
  const payload = {
    sub: String(user._id),
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const refreshTokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + parseExpiresToMs(process.env.JWT_REFRESH_EXPIRES_IN || "30d"));

  await AuthSession.create({
    userId: user._id,
    refreshTokenHash,
    userAgent: meta.userAgent || "",
    ipAddress: meta.ipAddress || "",
    expiresAt,
  });

  return {
    accessToken,
    refreshToken,
  };
}

async function registerUser({ email, password, name, locale }, meta) {
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    throw new ApiError(409, "Email already registered");
  }

  const passwordHash = await hashPassword(password);

  const user = await User.create({
    email,
    passwordHash,
    profile: {
      name: name || "",
      locale: locale || "en",
    },
    usage: {
      freeBooksUsed: 0,
      freeBooksLimit: Number(process.env.FREE_BOOK_LIMIT || 3),
    },
  });

  await getOrCreateSubscription(user._id);

  const tokens = await issueSessionTokens(user, meta);

  return {
    user,
    ...tokens,
  };
}

async function loginUser({ email, password }, meta) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, "Invalid credentials");
  }

  const tokens = await issueSessionTokens(user, meta);

  return {
    user,
    ...tokens,
  };
}

async function refreshSession(refreshToken, meta) {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token required");
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const refreshTokenHash = hashToken(refreshToken);
  const session = await AuthSession.findOne({
    refreshTokenHash,
    revokedAt: null,
  });

  if (!session || session.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh session expired");
  }

  session.revokedAt = new Date();
  await session.save();

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const tokens = await issueSessionTokens(user, meta);

  return {
    user,
    ...tokens,
  };
}

async function logoutSession(refreshToken) {
  if (!refreshToken) {
    return;
  }

  const refreshTokenHash = hashToken(refreshToken);

  await AuthSession.updateMany(
    { refreshTokenHash, revokedAt: null },
    {
      $set: {
        revokedAt: new Date(),
      },
    }
  );
}

module.exports = {
  registerUser,
  loginUser,
  refreshSession,
  logoutSession,
};
