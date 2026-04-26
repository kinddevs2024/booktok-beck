const { z } = require("zod");

const uploadBookBodySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  targetLanguage: z.string().min(2).max(10).optional(),
  voiceId: z.string().min(2).max(40).optional(),
  ambienceEnabled: z
    .union([z.boolean(), z.string()])
    .transform((value) => (typeof value === "string" ? value === "true" : value))
    .optional(),
});

const listBooksQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? Number(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? Number(val) : 20)),
});

const bookIdParamsSchema = z.object({
  bookId: z.string().min(10),
});

const updateBookPlayerPrefsSchema = z.object({
  ambienceEnabled: z.boolean().optional(),
});

module.exports = {
  uploadBookBodySchema,
  listBooksQuerySchema,
  bookIdParamsSchema,
  updateBookPlayerPrefsSchema,
};
