const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const Book = require("../models/Book");
const BookChapter = require("../models/BookChapter");
const ProcessingJob = require("../models/ProcessingJob");
const User = require("../models/User");
const BOOK_STATUS = require("../constants/bookStatus");
const logger = require("../config/logger");
const env = require("../config/env");
const { synthesizeSpeech } = require("../providers/tts");
const { extractWithMistralOCR } = require("../providers/ocr/mistralOcrProvider");
const storageProvider = require("../providers/storage");
const { classifyAmbienceTags, pickPrimaryTag } = require("../providers/ambience/sceneTagger");
const { getAmbienceAssetByTag } = require("../providers/ambience/ambienceLibraryService");
const { splitTextIntoChunks, detectLanguage, normalizeText, estimateDurationSeconds } = require("../utils/text");
const { ensureDir } = require("../utils/files");
const { concatAudioFiles, mixNarrationWithAmbience } = require("../utils/audio");
const { consumeBookUsageIfNeeded } = require("./subscriptionService");

async function upsertProcessingJob({ bookId, userId, status, progress, attempts, errorMessage }) {
  const update = {
    status,
    progress,
    attempts,
    errorMessage: errorMessage || "",
  };

  if (status === "active") {
    update.startedAt = new Date();
  }

  if (["completed", "failed"].includes(status)) {
    update.finishedAt = new Date();
  }

  await ProcessingJob.findOneAndUpdate(
    { bookId, jobType: "book.process" },
    {
      $set: update,
      $setOnInsert: {
        bookId,
        userId,
        jobType: "book.process",
        maxAttempts: 3,
      },
    },
    {
      upsert: true,
      new: true,
    }
  );
}

async function updateBook(bookId, fields) {
  await Book.findByIdAndUpdate(bookId, {
    $set: fields,
  });
}

async function extractText(book) {
  const buffer = await fs.promises.readFile(book.sourceFilePath);
  const parsed = await pdfParse(buffer);

  const directText = normalizeText(parsed.text || "");
  if (directText.length > 300) {
    return {
      text: directText,
      pages: parsed.numpages || 0,
      ocrUsed: false,
    };
  }

  const ocrText = normalizeText(await extractWithMistralOCR(book.sourceFilePath));
  if (ocrText.length > 100) {
    return {
      text: ocrText,
      pages: parsed.numpages || 0,
      ocrUsed: true,
    };
  }

  throw new Error("Could not extract enough text from PDF");
}

async function generateAudioChunks({ book, chunks, language, voiceId }) {
  const workDir = path.resolve(process.cwd(), "tmp", "audio", String(book._id));
  await ensureDir(workDir);

  const chunkPaths = [];

  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = chunks[index];
    const chunkPath = path.join(workDir, `chunk-${index + 1}.mp3`);

    await synthesizeSpeech({
      text: chunk,
      voice: voiceId,
      language,
      outputPath: chunkPath,
    });

    chunkPaths.push(chunkPath);

    const chunkProgress = 30 + Math.round(((index + 1) / chunks.length) * 45);
    await updateBook(book._id, {
      status: BOOK_STATUS.GENERATING,
      progress: chunkProgress,
    });
  }

  const narrationPath = path.join(workDir, "narration-merged.mp3");

  if (chunkPaths.length === 1) {
    await fs.promises.copyFile(chunkPaths[0], narrationPath);
  } else {
    await concatAudioFiles(chunkPaths, narrationPath);
  }

  return {
    workDir,
    narrationPath,
  };
}

async function maybeMixAmbience({ narrationPath, book, user }) {
  if (!book.ambienceEnabled || user.preferences?.narrationOnly) {
    return {
      finalPath: narrationPath,
      tags: ["library"],
    };
  }

  const tags = classifyAmbienceTags(book.textContent);
  const primaryTag = pickPrimaryTag(tags);
  const ambienceAsset = await getAmbienceAssetByTag(primaryTag);

  if (!ambienceAsset || !ambienceAsset.assetUrl || !fs.existsSync(ambienceAsset.assetUrl)) {
    return {
      finalPath: narrationPath,
      tags,
    };
  }

  const mixedPath = narrationPath.replace("narration-merged.mp3", "final-mixed.mp3");

  await updateBook(book._id, {
    status: BOOK_STATUS.MIXING,
    progress: 85,
  });

  await mixNarrationWithAmbience(narrationPath, ambienceAsset.assetUrl, mixedPath, 0.18);

  return {
    finalPath: mixedPath,
    tags,
  };
}

async function persistChapters({ bookId, chunks, narrationBaseUrl, tags }) {
  await BookChapter.deleteMany({ bookId });

  const chapters = chunks.slice(0, 24).map((chunk, index) => {
    const charStart = chunks.slice(0, index).join("").length;
    const charEnd = charStart + chunk.length;

    return {
      bookId,
      chapterIndex: index + 1,
      title: `Chapter ${index + 1}`,
      charStart,
      charEnd,
      narrationSegmentUrl: narrationBaseUrl,
      mixedSegmentUrl: narrationBaseUrl,
      ambienceTag: tags[Math.min(index, tags.length - 1)] || "library",
    };
  });

  if (chapters.length) {
    await BookChapter.insertMany(chapters);
  }
}

async function processBookJob({ bookId, userId, attempts = 1 }) {
  const [book, user] = await Promise.all([
    Book.findById(bookId),
    User.findById(userId),
  ]);

  if (!book || !user) {
    throw new Error("Book or user no longer exists");
  }

  await upsertProcessingJob({
    bookId,
    userId,
    status: "active",
    progress: 5,
    attempts,
  });

  try {
    await updateBook(bookId, {
      status: BOOK_STATUS.EXTRACTING,
      progress: 10,
      processingError: "",
    });

    const extracted = await extractText(book);
    const detectedLanguage = detectLanguage(extracted.text);
    const targetLanguage = book.targetLanguage || detectedLanguage;
    const chunks = splitTextIntoChunks(extracted.text, env.processing.chunkChars);

    if (!chunks.length) {
      throw new Error("Unable to build chunks from extracted text");
    }

    await updateBook(bookId, {
      textContent: extracted.text,
      totalPages: extracted.pages,
      detectedLanguage,
      targetLanguage,
      estimatedDurationSec: estimateDurationSeconds(extracted.text),
      status: BOOK_STATUS.GENERATING,
      progress: 25,
    });

    const { narrationPath } = await generateAudioChunks({
      book,
      chunks,
      language: targetLanguage,
      voiceId: book.voiceId,
    });

    const refreshedBook = await Book.findById(bookId);
    const { finalPath, tags } = await maybeMixAmbience({
      narrationPath,
      book: refreshedBook,
      user,
    });

    const narrationUpload = await storageProvider.saveAudio(narrationPath, `${bookId}-narration.mp3`);
    const finalUpload = await storageProvider.saveAudio(finalPath, `${bookId}-final.mp3`);

    await persistChapters({
      bookId,
      chunks,
      narrationBaseUrl: finalUpload.publicUrl,
      tags,
    });

    await updateBook(bookId, {
      status: BOOK_STATUS.READY,
      progress: 100,
      narrationAudioUrl: narrationUpload.publicUrl,
      finalAudioUrl: finalUpload.publicUrl,
      ambienceTagSummary: tags,
      processingError: "",
    });

    const readyBook = await Book.findById(bookId);
    if (!readyBook.isUsageCounted) {
      await consumeBookUsageIfNeeded(userId, bookId);
      readyBook.isUsageCounted = true;
      await readyBook.save();
    }

    await upsertProcessingJob({
      bookId,
      userId,
      status: "completed",
      progress: 100,
      attempts,
    });

    logger.info("Book processing completed", { bookId, userId });
  } catch (error) {
    logger.error("Book processing failed", { bookId, userId, message: error.message });

    await updateBook(bookId, {
      status: BOOK_STATUS.FAILED,
      progress: 100,
      processingError: error.message,
    });

    await upsertProcessingJob({
      bookId,
      userId,
      status: "failed",
      progress: 100,
      attempts,
      errorMessage: error.message,
    });

    throw error;
  }
}

module.exports = {
  processBookJob,
};
