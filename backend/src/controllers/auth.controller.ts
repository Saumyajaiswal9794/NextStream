import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { sendWelcomeEmail } from "../services/sendgrid.service.js";

export const postRegistrationWelcomeController = asyncHandler(async (req, res) => {
  const { email, name } = req.body as { email?: string; name?: string };

  if (!email) {
    throw new ApiError(400, "email is required");
  }

  await sendWelcomeEmail(email, name);

  res.status(200).json({ ok: true, message: "Welcome email sent" });
});
