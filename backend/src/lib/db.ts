import mongoose from "mongoose";
import { env } from "../config/env.js";

const globalCache = globalThis as typeof globalThis & {
  __mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose | null> | null };
};

const cached = globalCache.__mongoose ?? { conn: null, promise: null };
globalCache.__mongoose = cached;

export async function connectToDb() {
  if (!env.MONGODB_URI) return null;
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.MONGODB_URI, {
        dbName: env.MONGODB_DBNAME,
        serverSelectionTimeoutMS: 6000,
      })
      .then((m) => m)
      .catch(() => null);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
