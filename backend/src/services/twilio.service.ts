import Twilio from "twilio";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const twilioClient =
  env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN
    ? Twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
    : null;

export async function sendLiveStartedSms(toPhoneNumber: string, streamTitle: string) {
  if (!twilioClient || !env.TWILIO_FROM_NUMBER) {
    throw new ApiError(500, "Twilio is not configured. Set TWILIO_* env variables.");
  }

  const message = await twilioClient.messages.create({
    to: toPhoneNumber,
    from: env.TWILIO_FROM_NUMBER,
    body: `NextStream alert: Your live stream \"${streamTitle}\" has Started.`,
  });

  return { sid: message.sid, status: message.status };
}
