const { Router } = require("express");
const uploadBookFile = require("./upload.middleware");
const controller = require("./books.controller");
const validateRequest = require("../../middlewares/validateRequest");
const { authMiddleware } = require("../../middlewares/authMiddleware");
const { uploadLimiter } = require("../../middlewares/rateLimiters");
const { uploadBookBodySchema, listBooksQuerySchema, bookIdParamsSchema } = require("./books.schemas");

const router = Router();

router.use(authMiddleware);

router.post("/upload", uploadLimiter, uploadBookFile, validateRequest(uploadBookBodySchema), controller.upload);
router.get("/", validateRequest(listBooksQuerySchema, "query"), controller.list);
router.get("/:bookId", validateRequest(bookIdParamsSchema, "params"), controller.getById);
router.get("/:bookId/status", validateRequest(bookIdParamsSchema, "params"), controller.getStatus);
router.get("/:bookId/chapters", validateRequest(bookIdParamsSchema, "params"), controller.getChapters);
router.post("/:bookId/retry", validateRequest(bookIdParamsSchema, "params"), controller.retry);
router.delete("/:bookId", validateRequest(bookIdParamsSchema, "params"), controller.remove);

module.exports = router;
