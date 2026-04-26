const Stripe = require("stripe");
const env = require("../../config/env");

const stripe = env.stripe.secretKey ? new Stripe(env.stripe.secretKey) : null;

function getStripeClient() {
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }
  return stripe;
}

async function createCheckoutSession({ customerId, successUrl, cancelUrl }) {
  const client = getStripeClient();

  return client.checkout.sessions.create({
    mode: "subscription",
    customer: customerId || undefined,
    line_items: [{ price: env.stripe.premiumPriceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
  });
}

async function createBillingPortalSession({ customerId, returnUrl }) {
  const client = getStripeClient();
  return client.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
}

function constructWebhookEvent(rawBody, signature) {
  const client = getStripeClient();
  return client.webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
}

module.exports = {
  getStripeClient,
  createCheckoutSession,
  createBillingPortalSession,
  constructWebhookEvent,
};
