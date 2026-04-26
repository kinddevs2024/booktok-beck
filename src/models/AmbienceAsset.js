const mongoose = require("mongoose");

const ambienceAssetSchema = new mongoose.Schema(
  {
    tag: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    assetUrl: {
      type: String,
      required: true,
    },
    loudnessDb: {
      type: Number,
      default: -28,
    },
    license: {
      type: String,
      default: "licensed",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AmbienceAsset", ambienceAssetSchema);
