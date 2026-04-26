const path = require("path");
const { connectDatabase, disconnectDatabase } = require("../config/database");
const AmbienceAsset = require("../models/AmbienceAsset");

const tags = [
  "nature",
  "rain",
  "city",
  "road",
  "traffic",
  "library",
  "ocean",
  "wind",
  "night",
  "cars",
];

async function run() {
  await connectDatabase();

  for (const tag of tags) {
    const assetPath = path.resolve(process.cwd(), "assets", "ambience", `${tag}.mp3`);

    await AmbienceAsset.findOneAndUpdate(
      { tag },
      {
        $set: {
          displayName: tag[0].toUpperCase() + tag.slice(1),
          assetUrl: assetPath,
          loudnessDb: -28,
          license: "licensed",
        },
      },
      {
        upsert: true,
      }
    );
  }

  await disconnectDatabase();
  process.exit(0);
}

run().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
