const User = require("../models/User");
const Subscription = require("../models/Subscription");
const UsageLedger = require("../models/UsageLedger");
const env = require("../config/env");
const ApiError = require("../utils/apiError");

async function getOrCreateSubscription(userId) {
  let subscription = await Subscription.findOne({ userId });

  if (!subscription) {
    subscription = await Subscription.create({
      userId,
      plan: "free",
      status: "active",
    });
  }

  return subscription;
}

function hasPremiumAccess(subscription) {
  if (!subscription) {
    return false;
  }

  if (subscription.plan !== "premium") {
    return false;
  }

  return ["active", "trialing"].includes(subscription.status);
}

async function evaluateProcessingAccess(userId) {
  const [user, subscription] = await Promise.all([
    User.findById(userId),
    getOrCreateSubscription(userId),
  ]);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const premium = hasPremiumAccess(subscription);
  const remainingFreeBooks = Math.max(0, user.usage.freeBooksLimit - user.usage.freeBooksUsed);

  if (premium) {
    return {
      allowed: true,
      premium: true,
      remainingFreeBooks,
      subscription,
      user,
    };
  }

  if (remainingFreeBooks <= 0) {
    return {
      allowed: false,
      premium: false,
      remainingFreeBooks,
      reason: "FREE_LIMIT_REACHED",
      subscription,
      user,
    };
  }

  return {
    allowed: true,
    premium: false,
    remainingFreeBooks,
    subscription,
    user,
  };
}

async function consumeBookUsageIfNeeded(userId, bookId) {
  const subscription = await getOrCreateSubscription(userId);

  if (hasPremiumAccess(subscription)) {
    return;
  }

  const idempotencyKey = `book-processed:${userId}:${bookId}`;
  const existing = await UsageLedger.findOne({ idempotencyKey });
  if (existing) {
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found for usage update");
  }

  if (user.usage.freeBooksUsed >= user.usage.freeBooksLimit) {
    throw new ApiError(403, "Free plan limit reached");
  }

  await UsageLedger.create({
    userId,
    bookId,
    eventType: "book_processed_counted",
    idempotencyKey,
  });

  user.usage.freeBooksUsed += 1;
  await user.save();
}

async function setPremiumSubscriptionFromStripe({
  userId,
  stripeCustomerId,
  stripeSubscriptionId,
  status,
  currentPeriodEnd,
  cancelAtPeriodEnd,
}) {
  const subscription = await getOrCreateSubscription(userId);
  subscription.plan = "premium";
  subscription.status = status || "active";
  subscription.stripeCustomerId = stripeCustomerId || subscription.stripeCustomerId;
  subscription.stripeSubscriptionId = stripeSubscriptionId || subscription.stripeSubscriptionId;
  subscription.currentPeriodEnd = currentPeriodEnd || subscription.currentPeriodEnd;
  subscription.cancelAtPeriodEnd = Boolean(cancelAtPeriodEnd);
  await subscription.save();
  return subscription;
}

async function setFreePlan(userId) {
  const subscription = await getOrCreateSubscription(userId);
  subscription.plan = "free";
  subscription.status = "active";
  subscription.cancelAtPeriodEnd = false;
  subscription.currentPeriodEnd = null;
  await subscription.save();
  return subscription;
}

async function attachStripeCustomerIfMissing(userId, stripeCustomerId) {
  const subscription = await getOrCreateSubscription(userId);
  if (!subscription.stripeCustomerId && stripeCustomerId) {
    subscription.stripeCustomerId = stripeCustomerId;
    await subscription.save();
  }
  return subscription;
}

module.exports = {
  getOrCreateSubscription,
  hasPremiumAccess,
  evaluateProcessingAccess,
  consumeBookUsageIfNeeded,
  setPremiumSubscriptionFromStripe,
  setFreePlan,
  attachStripeCustomerIfMissing,
};
