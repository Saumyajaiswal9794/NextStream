import dotenv from "dotenv";
import path from "node:path";

const backendRoot = path.resolve(process.cwd(), "backend");
dotenv.config({ path: path.join(backendRoot, ".env.local") });
dotenv.config({ path: path.join(backendRoot, ".env") });

type Env = {
  BACKEND_PORT: number;
  FRONTEND_ORIGIN: string;
  MONGODB_URI?: string;
  MONGODB_DBNAME?: string;
  CLOUD_FRONT_DOMAIN: string;
  LIVE_MANIFEST_SIGNING_SECRET: string;
  LIVE_MANIFEST_TTL_SECONDS: number;
  LIVE_PUSH_INTERVAL_MS: number;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_FROM_NUMBER?: string;
  SENDGRID_API_KEY?: string;
  SENDGRID_FROM_EMAIL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  NEXTSTREAM_PREMIUM_PRICE_ID?: string;
  NEXTSTREAM_APP_BASE_URL: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL: string;
  ASSEMBLYAI_API_KEY?: string;
  ASSEMBLYAI_WEBHOOK_URL?: string;
};

export const env: Env = {
  BACKEND_PORT: Number(process.env.BACKEND_PORT || 4001),
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  MONGODB_URI: process.env.MONGODB_URI,
  MONGODB_DBNAME: process.env.MONGODB_DBNAME || "nextstream",
  CLOUD_FRONT_DOMAIN: process.env.CLOUD_FRONT_DOMAIN || "https://example.cloudfront.net",
  LIVE_MANIFEST_SIGNING_SECRET: process.env.LIVE_MANIFEST_SIGNING_SECRET || "dev-live-secret",
  LIVE_MANIFEST_TTL_SECONDS: Number(process.env.LIVE_MANIFEST_TTL_SECONDS || 30),
  LIVE_PUSH_INTERVAL_MS: Number(process.env.LIVE_PUSH_INTERVAL_MS || 5000),
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER,
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY,
  SENDGRID_FROM_EMAIL: process.env.SENDGRID_FROM_EMAIL,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  NEXTSTREAM_PREMIUM_PRICE_ID: process.env.NEXTSTREAM_PREMIUM_PRICE_ID,
  NEXTSTREAM_APP_BASE_URL: process.env.NEXTSTREAM_APP_BASE_URL || "http://localhost:3000",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
  ASSEMBLYAI_API_KEY: process.env.ASSEMBLYAI_API_KEY,
  ASSEMBLYAI_WEBHOOK_URL: process.env.ASSEMBLYAI_WEBHOOK_URL,
};
