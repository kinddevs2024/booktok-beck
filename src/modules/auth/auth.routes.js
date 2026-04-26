const { Router } = require("express");
const validateRequest = require("../../middlewares/validateRequest");
const { authLimiter } = require("../../middlewares/rateLimiters");
const { authMiddleware } = require("../../middlewares/authMiddleware");
const controller = require("./auth.controller");
const { registerSchema, loginSchema, refreshSchema } = require("./auth.schemas");

const router = Router();

router.post("/register", authLimiter, validateRequest(registerSchema), controller.register);
router.post("/login", authLimiter, validateRequest(loginSchema), controller.login);
router.post("/refresh", validateRequest(refreshSchema), controller.refresh);
router.post("/logout", controller.logout);
router.get("/me", authMiddleware, controller.me);

module.exports = router;
