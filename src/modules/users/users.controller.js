const asyncHandler = require("../../utils/asyncHandler");
const { getOrCreateSubscription } = require("../../services/subscriptionService");

const getProfile = asyncHandler(async (req, res) => {
  const subscription = await getOrCreateSubscription(req.user._id);

  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.profile,
      preferences: req.user.preferences,
      usage: req.user.usage,
    },
    subscription,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  if (req.body.name !== undefined) {
    req.user.profile.name = req.body.name;
  }

  if (req.body.locale !== undefined) {
    req.user.profile.locale = req.body.locale;
  }

  await req.user.save();

  res.json({ user: req.user });
});

const updatePreferences = asyncHandler(async (req, res) => {
  const fields = ["ambienceEnabled", "narrationOnly", "theme", "defaultVoice"];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      req.user.preferences[field] = req.body[field];
    }
  });

  await req.user.save();

  res.json({ preferences: req.user.preferences });
});

module.exports = {
  getProfile,
  updateProfile,
  updatePreferences,
};
