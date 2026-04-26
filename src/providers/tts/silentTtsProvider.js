const { createSilentAudio } = require("../../utils/audio");

async function synthesizeSilent({ text, outputPath }) {
  const words = text.split(/\s+/).filter(Boolean).length;
  const durationSec = Math.max(3, Math.ceil((words / 150) * 60));
  await createSilentAudio(outputPath, durationSec);
  return outputPath;
}

module.exports = {
  synthesizeSilent,
};
