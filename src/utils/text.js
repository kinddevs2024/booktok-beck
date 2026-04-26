const { franc } = require("franc-min");

const LANG_MAP = {
  eng: "en",
  rus: "ru",
  uzn: "uz",
  spa: "es",
  fra: "fr",
  deu: "de",
  ita: "it",
  por: "pt",
  ara: "ar",
  tur: "tr",
  hin: "hi",
  jpn: "ja",
  zho: "zh",
};

function normalizeText(input) {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function splitTextIntoChunks(text, maxChars = 1800) {
  const sanitized = normalizeText(text);
  if (!sanitized) {
    return [];
  }

  const paragraphs = sanitized.split("\n\n");
  const chunks = [];
  let current = "";

  paragraphs.forEach((paragraph) => {
    if (paragraph.length > maxChars) {
      const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
      sentences.forEach((sentence) => {
        if ((current + sentence).length > maxChars && current.length) {
          chunks.push(current.trim());
          current = "";
        }
        if (sentence.length > maxChars) {
          for (let i = 0; i < sentence.length; i += maxChars) {
            chunks.push(sentence.slice(i, i + maxChars).trim());
          }
          return;
        }
        current += `${sentence} `;
      });
      return;
    }

    if ((current + paragraph).length > maxChars && current.length) {
      chunks.push(current.trim());
      current = "";
    }

    current += `${paragraph}\n\n`;
  });

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.filter(Boolean);
}

function detectLanguage(text) {
  const sample = text.slice(0, 5000);
  const lang3 = franc(sample, { minLength: 20 });
  if (lang3 === "und") {
    return "en";
  }
  return LANG_MAP[lang3] || "en";
}

function estimateDurationSeconds(text) {
  const words = text.split(/\s+/).filter(Boolean).length;
  const wordsPerMinute = 150;
  return Math.max(30, Math.ceil((words / wordsPerMinute) * 60));
}

module.exports = {
  normalizeText,
  splitTextIntoChunks,
  detectLanguage,
  estimateDurationSeconds,
};
