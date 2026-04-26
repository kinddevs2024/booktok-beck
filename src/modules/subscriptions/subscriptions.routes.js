const { Router } = require("express");
const { authMiddleware } = require("../../middlewares/authMiddleware");
const controller = require("./subscriptions.controller");

const router = Router();

router.get("/status", authMiddleware, controller.getStatus);
router.post("/checkout-session", authMiddleware, controller.createCheckout);
router.post("/portal-session", authMiddleware, controller.createPortal);

module.exports = router;
