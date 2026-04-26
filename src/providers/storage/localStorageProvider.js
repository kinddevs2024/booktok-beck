const fs = require("fs");
const path = require("path");
const env = require("../../config/env");
const { ensureDir, joinSafe } = require("../../utils/files");

function toPublicMediaUrl(relativePath) {
  const cleaned = relativePath.replace(/\\/g, "/");
  return `/media/${cleaned}`;
}

async function saveUpload(tempPath, targetFileName) {
  const targetRelative = path.join("uploads", targetFileName);
  const targetAbsolute = joinSafe(path.resolve(process.cwd(), env.storage.localUploadDir), targetFileName);

  await ensureDir(path.dirname(targetAbsolute));
  await fs.promises.copyFile(tempPath, targetAbsolute);

  return {
    relativePath: targetRelative,
    absolutePath: targetAbsolute,
    publicUrl: toPublicMediaUrl(targetRelative),
  };
}

async function saveAudio(tempPath, targetFileName) {
  const targetRelative = path.join("audio", targetFileName);
  const baseAudioDir = path.resolve(process.cwd(), env.storage.localAudioDir);
  const targetAbsolute = joinSafe(baseAudioDir, targetFileName);

  await ensureDir(path.dirname(targetAbsolute));

  if (tempPath !== targetAbsolute) {
    await fs.promises.copyFile(tempPath, targetAbsolute);
  }

  return {
    relativePath: targetRelative,
    absolutePath: targetAbsolute,
    publicUrl: toPublicMediaUrl(targetRelative),
  };
}

module.exports = {
  saveUpload,
  saveAudio,
  toPublicMediaUrl,
};
