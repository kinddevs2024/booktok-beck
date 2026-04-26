const { Router } = require("express");
const controller = require("./admin.controller");
const { authMiddleware, requireAdmin } = require("../../middlewares/authMiddleware");

const router = Router();

router.use(authMiddleware, requireAdmin);

router.get("/jobs", controller.getJobs);
router.get("/users/:userId/usage", controller.getUserUsage);
router.post("/jobs/:jobId/requeue", controller.requeueJob);

module.exports = router;
