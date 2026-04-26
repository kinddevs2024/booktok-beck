const { Router } = require("express");
const controller = require("./player.controller");
const { authMiddleware } = require("../../middlewares/authMiddleware");
const validateRequest = require("../../middlewares/validateRequest");
const { bookIdParamsSchema, updateBookPlayerPrefsSchema } = require("../books/books.schemas");

const router = Router();

router.use(authMiddleware);

router.get("/books/:bookId/stream-url", validateRequest(bookIdParamsSchema, "params"), controller.getStreamUrl);
router.get("/books/:bookId/download-url", validateRequest(bookIdParamsSchema, "params"), controller.getDownloadUrl);
router.patch(
  "/books/:bookId/preferences",
  validateRequest(bookIdParamsSchema, "params"),
  validateRequest(updateBookPlayerPrefsSchema),
  controller.updatePlayerPreferences
);

module.exports = router;
