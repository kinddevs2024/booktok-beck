const { z } = require("zod");

const updateProfileSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  locale: z.string().min(2).max(8).optional(),
});

const updatePreferencesSchema = z.object({
  ambienceEnabled: z.boolean().optional(),
  narrationOnly: z.boolean().optional(),
  theme: z.enum(["system", "light", "dark"]).optional(),
  defaultVoice: z.string().min(2).max(40).optional(),
});

module.exports = {
  updateProfileSchema,
  updatePreferencesSchema,
};
