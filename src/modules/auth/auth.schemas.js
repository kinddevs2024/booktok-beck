const { z } = require("zod");

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(120),
  name: z.string().min(1).max(80).optional(),
  locale: z.string().min(2).max(8).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(120),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
};
