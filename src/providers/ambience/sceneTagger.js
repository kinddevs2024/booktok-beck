const TAG_RULES = [
  { tag: "nature", keywords: ["forest", "tree", "mountain", "birds", "river", "nature"] },
  { tag: "rain", keywords: ["rain", "storm", "thunder", "drizzle"] },
  { tag: "city", keywords: ["city", "downtown", "street", "urban"] },
  { tag: "road", keywords: ["road", "highway", "lane", "journey"] },
  { tag: "traffic", keywords: ["traffic", "intersection", "horn", "bus"] },
  { tag: "library", keywords: ["library", "book", "archive", "reading"] },
  { tag: "ocean", keywords: ["ocean", "sea", "waves", "beach"] },
  { tag: "wind", keywords: ["wind", "breeze", "gust"] },
  { tag: "night", keywords: ["night", "moon", "midnight", "dark"] },
  { tag: "cars", keywords: ["car", "engine", "vehicle", "garage"] },
];

function classifyAmbienceTags(text) {
  const lowered = text.toLowerCase();
  const matched = TAG_RULES.filter((rule) =>
    rule.keywords.some((keyword) => lowered.includes(keyword))
  ).map((rule) => rule.tag);

  if (!matched.length) {
    return ["library"];
  }

  return Array.from(new Set(matched));
}

function pickPrimaryTag(tags) {
  return tags[0] || "library";
}

module.exports = {
  classifyAmbienceTags,
  pickPrimaryTag,
};
