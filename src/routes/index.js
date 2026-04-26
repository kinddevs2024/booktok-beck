const { Router } = require("express");
const authRoutes = require("../modules/auth/auth.routes");
const booksRoutes = require("../modules/books/books.routes");
const playerRoutes = require("../modules/player/player.routes");
const usersRoutes = require("../modules/users/users.routes");
const subscriptionsRoutes = require("../modules/subscriptions/subscriptions.routes");
const adminRoutes = require("../modules/admin/admin.routes");
const { stripeWebhook } = require("../modules/subscriptions/subscriptions.controller");

const router = Router();

router.use("/auth", authRoutes);
router.use("/books", booksRoutes);
router.use("/player", playerRoutes);
router.use("/users", usersRoutes);
router.use("/subscription", subscriptionsRoutes);
router.post("/webhooks/stripe", stripeWebhook);
router.use("/admin", adminRoutes);

module.exports = router;

