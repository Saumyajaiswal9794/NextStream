import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env.local") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const uri = process.env.MONGODB_URI;

let cached = global.__mongoose ?? { conn: null, promise: null };
global.__mongoose = cached;

export async function connectToDb() {
  if (cached.conn) return cached.conn;
  if (!uri) {
    console.warn("[backend] MONGODB_URI not set — live channels will use in-memory defaults.");
    return null;
  }
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DBNAME || "nextstream",
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        console.log("[backend] MongoDB connected.");
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        console.error("[backend] MongoDB connection failed:", err.message);
        return null;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
