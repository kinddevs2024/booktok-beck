const mongoose = require("mongoose");

const bookChapterSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    chapterIndex: { type: Number, required: true },
    title: { type: String, default: "Chapter" },
    charStart: { type: Number, default: 0 },
    charEnd: { type: Number, default: 0 },
    narrationSegmentUrl: { type: String, default: "" },
    mixedSegmentUrl: { type: String, default: "" },
    ambienceTag: { type: String, default: "library" },
  },
  {
    timestamps: true,
  }
);

bookChapterSchema.index({ bookId: 1, chapterIndex: 1 }, { unique: true });

module.exports = mongoose.model("BookChapter", bookChapterSchema);
