const fs = require("fs");
const path = require("path");

async function ensureDir(dirPath) {
  await fs.promises.mkdir(dirPath, { recursive: true });
}

async function safeUnlink(filePath) {
  try {
    await fs.promises.unlink(filePath);
  } catch (_error) {
    // Ignore missing files.
  }
}

function joinSafe(baseDir, fileName) {
  const targetPath = path.resolve(baseDir, fileName);
  const basePath = path.resolve(baseDir);

  if (!targetPath.startsWith(basePath)) {
    throw new Error("Unsafe path detected");
  }

  return targetPath;
}

module.exports = {
  ensureDir,
  safeUnlink,
  joinSafe,
};
