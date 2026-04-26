const logger = require("../../config/logger");
const env = require("../../config/env");
const { synthesizeWithOpenAI } = require("./openaiTtsProvider");
const { synthesizeWithGoogle } = require("./googleTtsProvider");
const { synthesizeSilent } = require("./silentTtsProvider");

async function synthesizeSpeech(params) {
  const provider = env.providers.defaultTtsProvider;

  try {
    if (provider === "google") {
      return await synthesizeWithGoogle(params);
    }

    if (provider === "openai") {
      return await synthesizeWithOpenAI(params);
    }

    return await synthesizeSilent(params);
  } catch (error) {
    logger.warn("Primary TTS provider failed, using silent fallback", {
      provider,
      message: error.message,
    });
    return synthesizeSilent(params);
  }
}

module.exports = {
  synthesizeSpeech,
};
