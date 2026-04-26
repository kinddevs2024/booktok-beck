const { Router } = require("express");
const controller = require("./users.controller");
const { authMiddleware } = require("../../middlewares/authMiddleware");
const validateRequest = require("../../middlewares/validateRequest");
const { updateProfileSchema, updatePreferencesSchema } = require("./users.schemas");

const router = Router();

router.use(authMiddleware);

router.get("/profile", controller.getProfile);
router.patch("/profile", validateRequest(updateProfileSchema), controller.updateProfile);
router.patch("/preferences", validateRequest(updatePreferencesSchema), controller.updatePreferences);

module.exports = router;
