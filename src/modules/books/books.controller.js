const path = require("path");
const asyncHandler = require("../../utils/asyncHandler");
const ApiError = require("../../utils/apiError");
const storageProvider = require("../../providers/storage");
const { createBookFromUpload, listBooksByUser, getOwnedBookOrThrow, deleteBookAndAssets } = require("../../services/bookService");
const { evaluateProcessingAccess } = require("../../services/subscriptionService");
const { enqueueBookProcessing } = require("../../queues/bookQueue");
const BookChapter = require("../../models/BookChapter");

const upload = asyncHandler(async (req, res) => {
  const access = await evaluateProcessingAccess(req.user._id);
  if (!access.allowed) {
    throw new ApiError(403, "Free limit reached, upgrade required", {
      code: "FREE_LIMIT_REACHED",
      remainingFreeBooks: access.remainingFreeBooks,
    });
  }

  if (!req.file) {
    throw new ApiError(400, "Missing PDF file in `book` field");
  }

  const ext = path.extname(req.file.originalname) || ".pdf";
  const stored = await storageProvider.saveUpload(req.file.path, `${req.user._id}-${Date.now()}${ext}`);

  const book = await createBookFromUpload({
    userId: req.user._id,
    file: {
      originalname: req.file.originalname,
      size: req.file.size,
      publicUrl: stored.publicUrl,
      absolutePath: stored.absolutePath || req.file.path,
    },
    title: req.body.title,
    targetLanguage: req.body.targetLanguage,
    voiceId: req.body.voiceId,
    ambienceEnabled: req.body.ambienceEnabled,
  });

  await enqueueBookProcessing({
    bookId: book._id,
    userId: req.user._id,
    requestId: req.requestId,
  });

  res.status(201).json({
    book,
    quota: {
      remainingFreeBooks: access.remainingFreeBooks,
      premium: access.premium,
    },
  });
});

const list = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(50, Number(req.query.limit || 20));

  const result = await listBooksByUser(req.user._id, { page, limit });
  res.json(result);
});

const getById = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);
  res.json({ book });
});

const getStatus = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);
  res.json({
    status: book.status,
    progress: book.progress,
    error: book.processingError || null,
  });
});

const getChapters = asyncHandler(async (req, res) => {
  await getOwnedBookOrThrow(req.user._id, req.params.bookId);
  const chapters = await BookChapter.find({ bookId: req.params.bookId }).sort({ chapterIndex: 1 });
  res.json({ chapters });
});

const retry = asyncHandler(async (req, res) => {
  const book = await getOwnedBookOrThrow(req.user._id, req.params.bookId);

  if (book.status !== "failed") {
    throw new ApiError(409, "Only failed books can be retried");
  }

  await enqueueBookProcessing({
    bookId: book._id,
    userId: req.user._id,
    requestId: req.requestId,
  });

  res.status(202).json({
    message: "Book reprocessing queued",
    bookId: book._id,
  });
});

const remove = asyncHandler(async (req, res) => {
  await deleteBookAndAssets(req.user._id, req.params.bookId);
  res.status(204).send();
});

module.exports = {
  upload,
  list,
  getById,
  getStatus,
  getChapters,
  retry,
  remove,
};
