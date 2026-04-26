const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    sourceFileName: { type: String, required: true },
    sourceFileUrl: { type: String, required: true },
    sourceFilePath: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
    totalPages: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["uploaded", "extracting", "generating", "mixing", "ready", "failed"],
      default: "uploaded",
      index: true,
    },
    detectedLanguage: { type: String, default: "en" },
    targetLanguage: { type: String, default: "en" },
    voiceId: { type: String, default: "alloy" },
    estimatedDurationSec: { type: Number, default: 0 },
    textContent: { type: String, default: "" },
    narrationAudioUrl: { type: String, default: "" },
    finalAudioUrl: { type: String, default: "" },
    ambienceEnabled: { type: Boolean, default: true },
    ambienceTagSummary: { type: [String], default: [] },
    processingError: { type: String, default: "" },
    isUsageCounted: { type: Boolean, default: false },
    progress: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Book", bookSchema);
