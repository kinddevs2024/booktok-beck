const asyncHandler = require("../../utils/asyncHandler");
const ApiError = require("../../utils/apiError");
const { getOwnedBookOrThrow } = require("../../services/bookService");

const getStreamUrl = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);

  if (book.status !== "ready") {
    throw new ApiError(409, "Book is not ready yet");
  }

  res.json({
    streamUrl: book.finalAudioUrl || book.narrationAudioUrl,
    narrationUrl: book.narrationAudioUrl,
    ambienceTags: book.ambienceTagSummary,
    detectedLanguage: book.detectedLanguage,
    targetLanguage: book.targetLanguage,
    voiceId: book.voiceId,
  });
});

const getDownloadUrl = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);
  if (book.status !== "ready") {
    throw new ApiError(409, "Book is not ready yet");
  }

  res.json({
    downloadUrl: book.finalAudioUrl || book.narrationAudioUrl,
  });
});

const updatePlayerPreferences = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);

  if (typeof req.body.ambienceEnabled === "boolean") {
    book.ambienceEnabled = req.body.ambienceEnabled;
    await book.save();
  }

  res.json({ book });
});

module.exports = {
  getStreamUrl,
  getDownloadUrl,
  updatePlayerPreferences,
};
