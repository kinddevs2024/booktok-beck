const crypto = require("crypto");
const asyncHandler = require("../../utils/asyncHandler");
const ApiError = require("../../utils/apiError");
const Subscription = require("../../models/Subscription");
const StripeEventLog = require("../../models/StripeEventLog");
const { getOrCreateSubscription, setPremiumSubscriptionFromStripe, setFreePlan } = require("../../services/subscriptionService");
const { createCheckoutSession, createBillingPortalSession, getStripeClient, constructWebhookEvent } = require("../../providers/payment/stripeProvider");
const env = require("../../config/env");

const getStatus = asyncHandler(async (req, res) => {
  const subscription = await getOrCreateSubscription(req.user._id);
  res.json({ subscription });
});

const createCheckout = asyncHandler(async (req, res) => {
  if (!env.stripe.secretKey || !env.stripe.premiumPriceId) {
    throw new ApiError(503, "Stripe billing not configured");
  }

  const existing = await getOrCreateSubscription(req.user._id);
  const stripeClient = getStripeClient();

  let stripeCustomerId = existing.stripeCustomerId;

  if (!stripeCustomerId) {
    const customer = await stripeClient.customers.create({
      email: req.user.email,
      metadata: {
        userId: String(req.user._id),
      },
    });

    stripeCustomerId = customer.id;
    existing.stripeCustomerId = customer.id;
    await existing.save();
  }

  const successUrl = `${env.app.frontendUrl}/app/subscription?status=success`;
  const cancelUrl = `${env.app.frontendUrl}/app/subscription?status=cancel`;

  const session = await createCheckoutSession({
    customerId: stripeCustomerId,
    successUrl,
    cancelUrl,
  });

  res.json({ checkoutUrl: session.url, sessionId: session.id });
});

const createPortal = asyncHandler(async (req, res) => {
  if (!env.stripe.secretKey) {
    throw new ApiError(503, "Stripe billing not configured");
  }

  const subscription = await getOrCreateSubscription(req.user._id);

  if (!subscription.stripeCustomerId) {
    throw new ApiError(400, "Stripe customer is not available for this user");
  }

  const portal = await createBillingPortalSession({
    customerId: subscription.stripeCustomerId,
    returnUrl: `${env.app.frontendUrl}/app/subscription`,
  });

  res.json({ portalUrl: portal.url });
});

async function applyStripeSubscriptionEvent(stripeSub) {
  const customerId = stripeSub.customer;
  const stripeSubscriptionId = stripeSub.id;
  const status = stripeSub.status;
  const cancelAtPeriodEnd = stripeSub.cancel_at_period_end;
  const currentPeriodEnd = stripeSub.current_period_end
    ? new Date(stripeSub.current_period_end * 1000)
    : null;

  const subscription = await Subscription.findOne({ stripeCustomerId: customerId });
  if (!subscription) {
    return;
  }

  if (["active", "trialing", "past_due"].includes(status)) {
    await setPremiumSubscriptionFromStripe({
      userId: subscription.userId,
      stripeCustomerId: customerId,
      stripeSubscriptionId,
      status,
      currentPeriodEnd,
      cancelAtPeriodEnd,
    });
    return;
  }

  await setFreePlan(subscription.userId);
}

const stripeWebhook = asyncHandler(async (req, res) => {
  let event;

  if (env.stripe.webhookSecret && req.headers["stripe-signature"] && req.rawBody) {
    event = constructWebhookEvent(req.rawBody, req.headers["stripe-signature"]);
  } else {
    event = req.body;
  }

  if (!event?.id) {
    throw new ApiError(400, "Invalid Stripe event payload");
  }

  const existing = await StripeEventLog.findOne({ eventId: event.id });
  if (existing?.processed) {
    res.json({ received: true, deduplicated: true });
    return;
  }

  const payloadHash = crypto.createHash("sha256").update(JSON.stringify(event)).digest("hex");

  await StripeEventLog.findOneAndUpdate(
    { eventId: event.id },
    {
      $set: {
        type: event.type,
        payloadHash,
      },
      $setOnInsert: {
        processed: false,
      },
    },
    {
      upsert: true,
      new: true,
    }
  );

  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    await applyStripeSubscriptionEvent(event.data.object);
  }

  if (event.type === "customer.subscription.deleted") {
    await applyStripeSubscriptionEvent(event.data.object);
  }

  await StripeEventLog.updateOne(
    { eventId: event.id },
    {
      $set: {
        processed: true,
        processedAt: new Date(),
      },
    }
  );

  res.json({ received: true });
});

module.exports = {
  getStatus,
  createCheckout,
  createPortal,
  stripeWebhook,
};
