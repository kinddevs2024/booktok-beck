const fs = require("fs");
const path = require("path");
const AmbienceAsset = require("../../models/AmbienceAsset");

async function getAmbienceAssetByTag(tag) {
  const fromDb = await AmbienceAsset.findOne({ tag }).lean();
  if (fromDb) {
    return fromDb;
  }

  const localFile = path.resolve(process.cwd(), "assets", "ambience", `${tag}.mp3`);
  if (fs.existsSync(localFile)) {
    return {
      tag,
      displayName: tag,
      assetUrl: localFile,
      loudnessDb: -28,
      license: "local",
    };
  }

  return null;
}

module.exports = {
  getAmbienceAssetByTag,
};
