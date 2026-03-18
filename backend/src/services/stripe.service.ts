import Stripe from "stripe";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export async function createPremiumCheckoutSession(params: {
  customerEmail: string;
  userId: string;
  successUrl?: string;
  cancelUrl?: string;
}) {
  if (!stripe || !env.NEXTSTREAM_PREMIUM_PRICE_ID) {
    throw new ApiError(500, "Stripe is not configured. Set STRIPE_SECRET_KEY and NEXTSTREAM_PREMIUM_PRICE_ID.");
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: params.customerEmail,
    line_items: [{ price: env.NEXTSTREAM_PREMIUM_PRICE_ID, quantity: 1 }],
    success_url:
      params.successUrl ||
      `${env.NEXTSTREAM_APP_BASE_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: params.cancelUrl || `${env.NEXTSTREAM_APP_BASE_URL}/billing/cancel`,
    metadata: {
      userId: params.userId,
      tier: "premium",
      feature: "pipeline-a-movie-library",
    },
  });

  return session;
}
