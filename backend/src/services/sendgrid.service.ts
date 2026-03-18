import sgMail from "@sendgrid/mail";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

if (env.SENDGRID_API_KEY) {
  sgMail.setApiKey(env.SENDGRID_API_KEY);
}

export async function sendWelcomeEmail(toEmail: string, userName?: string) {
  if (!env.SENDGRID_API_KEY || !env.SENDGRID_FROM_EMAIL) {
    throw new ApiError(500, "SendGrid is not configured. Set SENDGRID_API_KEY and SENDGRID_FROM_EMAIL.");
  }

  await sgMail.send({
    to: toEmail,
    from: env.SENDGRID_FROM_EMAIL,
    subject: "Welcome to NextStream",
    html: `
      <h2>Welcome to NextStream${userName ? `, ${userName}` : ""}!</h2>
      <p>Your account is ready. Start exploring Live streams and Premium movie resources.</p>
    `,
  });

  return { ok: true };
}
