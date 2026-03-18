import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { createPremiumCheckoutSession } from "../services/stripe.service.js";

export const createPremiumCheckoutController = asyncHandler(async (req, res) => {
  const { userId, email, successUrl, cancelUrl } = req.body as {
    userId?: string;
    email?: string;
    successUrl?: string;
    cancelUrl?: string;
  };

  if (!userId || !email) {
    throw new ApiError(400, "userId and email are required");
  }

  const session = await createPremiumCheckoutSession({
    userId,
    customerEmail: email,
    successUrl,
    cancelUrl,
  });

  res.status(200).json({ ok: true, url: session.url, sessionId: session.id });
});
