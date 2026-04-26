const fs = require("fs");
const path = require("path");
const Book = require("../models/Book");
const BookChapter = require("../models/BookChapter");
const ApiError = require("../utils/apiError");

async function createBookFromUpload({ userId, file, title, targetLanguage, voiceId, ambienceEnabled }) {
  return Book.create({
    userId,
    title: title || file.originalname.replace(/\.pdf$/i, ""),
    sourceFileName: file.originalname,
    sourceFileUrl: file.publicUrl,
    sourceFilePath: file.absolutePath || "",
    fileSize: file.size,
    status: "uploaded",
    targetLanguage: targetLanguage || "en",
    voiceId: voiceId || "alloy",
    ambienceEnabled: ambienceEnabled ?? true,
    progress: 1,
  });
}

async function getOwnedBookOrThrow(userId, bookId) {
  const book = await Book.findOne({ _id: bookId, userId });
  if (!book) {
    throw new ApiError(404, "Book not found");
  }
  return book;
}

async function listBooksByUser(userId, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Book.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Book.countDocuments({ userId }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function deleteBookAndAssets(userId, bookId) {
  const book = await getOwnedBookOrThrow(userId, bookId);

  if (book.sourceFilePath) {
    try {
      await fs.promises.unlink(path.resolve(book.sourceFilePath));
    } catch (_error) {
      // ignore
    }
  }

  await Promise.all([
    Book.deleteOne({ _id: book._id }),
    BookChapter.deleteMany({ bookId: book._id }),
  ]);

  return book;
}

module.exports = {
  createBookFromUpload,
  getOwnedBookOrThrow,
  listBooksByUser,
  deleteBookAndAssets,
};
