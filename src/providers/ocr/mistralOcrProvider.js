const env = require("../../config/env");

async function extractWithMistralOCR(_filePath) {
  if (!env.providers.mistralApiKey) {
    return "";
  }

  // Mistral OCR implementation should upload a document and call /v1/ocr.
  // This MVP keeps OCR optional and falls back to direct PDF extraction if OCR is unavailable.
  return "";
}

module.exports = {
  extractWithMistralOCR,
};
