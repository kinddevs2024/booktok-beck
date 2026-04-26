const { spawn } = require("child_process");
const env = require("../config/env");

function runFfmpeg(args = []) {
  return new Promise((resolve, reject) => {
    const proc = spawn(env.processing.ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });

    let stderr = "";

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    proc.on("error", (error) => {
      reject(error);
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`FFmpeg failed with code ${code}: ${stderr}`));
    });
  });
}

module.exports = {
  runFfmpeg,
};
