const fs = require("fs");
const path = require("path");
const { runFfmpeg } = require("./ffmpeg");
const { ensureDir } = require("./files");

async function createSilentAudio(outputPath, durationSec) {
  await ensureDir(path.dirname(outputPath));

  await runFfmpeg([
    "-y",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-t",
    String(durationSec),
    "-q:a",
    "9",
    "-acodec",
    "libmp3lame",
    outputPath,
  ]);
}

async function concatAudioFiles(files, outputPath) {
  if (!files.length) {
    throw new Error("No audio chunks to merge");
  }

  await ensureDir(path.dirname(outputPath));

  const concatListPath = path.resolve(path.dirname(outputPath), `concat-${Date.now()}.txt`);
  const concatData = files.map((file) => `file '${file.replace(/'/g, "'\\''")}'`).join("\n");
  await fs.promises.writeFile(concatListPath, concatData, "utf8");

  await runFfmpeg([
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    concatListPath,
    "-c",
    "copy",
    outputPath,
  ]);

  await fs.promises.unlink(concatListPath);
}

async function mixNarrationWithAmbience(narrationPath, ambiencePath, outputPath, ambienceWeight = 0.18) {
  await ensureDir(path.dirname(outputPath));

  await runFfmpeg([
    "-y",
    "-stream_loop",
    "-1",
    "-i",
    ambiencePath,
    "-i",
    narrationPath,
    "-filter_complex",
    `[0:a]volume=${ambienceWeight}[amb];[amb][1:a]amix=inputs=2:duration=second:dropout_transition=0:weights=1 1:normalize=0[out]`,
    "-map",
    "[out]",
    "-c:a",
    "libmp3lame",
    "-q:a",
    "2",
    outputPath,
  ]);
}

module.exports = {
  createSilentAudio,
  concatAudioFiles,
  mixNarrationWithAmbience,
};
