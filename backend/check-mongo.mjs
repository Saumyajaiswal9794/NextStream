import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "node:fs";
import dns from "node:dns";

function loadEnvFile(path) {
  if (!fs.existsSync(path)) return;
  const buf = fs.readFileSync(path);
  // dotenv expects UTF-8 text; Windows sometimes saves .env as UTF-16LE.
  let text = buf.toString("utf8");
  if (text.includes("\u0000")) {
    text = buf.toString("utf16le");
  }
  const parsed = dotenv.parse(text);
  for (const [k, v] of Object.entries(parsed)) {
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const dnsServersRaw =
  process.env.MONGODB_DNS_SERVERS ?? process.env.DNS_SERVERS ?? "";
const dnsServers = dnsServersRaw
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

const uri = process.env.MONGODB_URI ?? process.env.MONGO_URI;

if (!uri) {
  console.error("Missing env var: MONGODB_URI (or MONGO_URI)");
  process.exitCode = 1;
  process.exit();
}

async function main() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DBNAME || undefined,
      serverSelectionTimeoutMS: 7000,
    });

    const admin = mongoose.connection.db.admin();
    await admin.ping();
    console.log("✅ MongoDB connected and ping succeeded.");
  } catch (err) {
    console.error("❌ MongoDB connection failed.");
    console.error(err?.message ?? err);
    process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
  }
}

await main();
