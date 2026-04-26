const asyncHandler = require("../../utils/asyncHandler");
const { registerUser, loginUser, refreshSession, logoutSession } = require("../../services/authService");
const { getOrCreateSubscription } = require("../../services/subscriptionService");

function sanitizeUser(user) {
  return {
    id: user._id,
    email: user.email,
    role: user.role,
    profile: user.profile,
    preferences: user.preferences,
    usage: user.usage,
    createdAt: user.createdAt,
  };
}

function setRefreshCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body, {
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip,
  });

  const subscription = await getOrCreateSubscription(result.user._id);

  setRefreshCookie(res, result.refreshToken);

  res.status(201).json({
    user: sanitizeUser(result.user),
    subscription,
    tokens: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body, {
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip,
  });

  const subscription = await getOrCreateSubscription(result.user._id);
  setRefreshCookie(res, result.refreshToken);

  res.json({
    user: sanitizeUser(result.user),
    subscription,
    tokens: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;

  const result = await refreshSession(refreshToken, {
    userAgent: req.headers["user-agent"],
    ipAddress: req.ip,
  });

  const subscription = await getOrCreateSubscription(result.user._id);

  setRefreshCookie(res, result.refreshToken);

  res.json({
    user: sanitizeUser(result.user),
    subscription,
    tokens: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  await logoutSession(refreshToken);
  res.clearCookie("refreshToken");
  res.status(204).send();
});

const me = asyncHandler(async (req, res) => {
  const subscription = await getOrCreateSubscription(req.user._id);

  res.json({
    user: sanitizeUser(req.user),
    subscription,
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
