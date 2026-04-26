const fs = require("fs");
const path = require("path");
const multer = require("multer");
const env = require("../../config/env");

const uploadTempDir = path.resolve(process.cwd(), "tmp", "uploads", "raw");
fs.mkdirSync(uploadTempDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadTempDir);
  },
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  const isPdfMime = file.mimetype === "application/pdf";
  const isPdfExt = file.originalname.toLowerCase().endsWith(".pdf");

  if (!isPdfMime && !isPdfExt) {
    cb(new Error("Only PDF files are allowed"), false);
    return;
  }

  cb(null, true);
};

const uploadBookFile = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.processing.maxPdfSizeMb * 1024 * 1024,
  },
}).single("book");

module.exports = uploadBookFile;
