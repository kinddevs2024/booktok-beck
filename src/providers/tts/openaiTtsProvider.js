const fs = require("fs");
const path = require("path");
const axios = require("axios");
const env = require("../../config/env");
const { ensureDir } = require("../../utils/files");

async function synthesizeWithOpenAI({ text, voice, outputPath, language }) {
  if (!env.providers.openaiApiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  await ensureDir(path.dirname(outputPath));

  const response = await axios.post(
    "https://api.openai.com/v1/audio/speech",
    {
      model: env.providers.openaiTtsModel,
      voice: voice || "alloy",
      input: text,
      instructions: `Narrate in a premium audiobook style. Output language: ${language || "en"}. Keep clarity and natural pacing.`,
      format: "mp3",
    },
    {
      headers: {
        Authorization: `Bearer ${env.providers.openaiApiKey}`,
        "Content-Type": "application/json",
      },
      responseType: "arraybuffer",
      timeout: 120000,
    }
  );

  await fs.promises.writeFile(outputPath, response.data);
  return outputPath;
}

module.exports = {
  synthesizeWithOpenAI,
};
