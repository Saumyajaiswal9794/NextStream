import mongoose from "mongoose";
import dns from "node:dns";

declare global {
  // eslint-disable-next-line no-var
  var __mongoose:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

const uri = process.env.MONGODB_URI ?? process.env.MONGO_URI;
if (!uri) {
  // Intentionally throw at module eval time so misconfig is obvious.
  throw new Error("Missing env var: MONGODB_URI (or MONGO_URI)");
}
const mongoUri: string = uri;

const dnsServersRaw =
  process.env.MONGODB_DNS_SERVERS ?? process.env.DNS_SERVERS ?? "";
const dnsServers = dnsServersRaw
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

const cached = globalThis.__mongoose ?? { conn: null, promise: null };
globalThis.__mongoose = cached;

export async function connectToDb() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        dbName: process.env.MONGODB_DBNAME || undefined,
      })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

