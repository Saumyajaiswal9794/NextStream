import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { WebSocketServer } from "ws";

import { getCachedManifest, setCachedManifest } from "./lib/cache.mjs";
import { buildSignedManifestUrl } from "./lib/manifest.mjs";
import { connectToDb } from "./lib/db.mjs";
import { LiveChannel, defaultChannels } from "./lib/liveChannel.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env.local") });
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const server = http.createServer(app);

const PORT = Number(process.env.BACKEND_PORT || 4001);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const MANIFEST_TTL_SECONDS = Number(process.env.LIVE_MANIFEST_TTL_SECONDS || 30);
const PUSH_INTERVAL_MS = Number(process.env.LIVE_PUSH_INTERVAL_MS || 5000);

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

let channels = [];

async function initializeChannels() {
  await connectToDb();
  
  if (!channels || channels.length === 0) {
    channels = await LiveChannel.find({}).lean();
    if (channels.length === 0) {
      console.log("[backend] No live channels in DB — seeding defaults.");
      await LiveChannel.insertMany(defaultChannels);
      channels = defaultChannels;
    }
  }
}

function toLivePayload(channel) {
  const cacheKey = `live:manifest:${channel.streamKey}`;

  return getCachedManifest(cacheKey).then(async (cached) => {
    if (cached?.manifestUrl && cached?.expiresAt) {
      return {
        ...channel,
        manifestUrl: cached.manifestUrl,
        expiresAt: cached.expiresAt,
      };
    }

    const generated = buildSignedManifestUrl({
      cloudFrontDomain: process.env.CLOUD_FRONT_DOMAIN,
      streamKey: channel.streamKey,
      secret: process.env.LIVE_MANIFEST_SIGNING_SECRET,
      ttlSeconds: MANIFEST_TTL_SECONDS,
    });

    await setCachedManifest(cacheKey, generated, Math.max(MANIFEST_TTL_SECONDS - 2, 1));

    return {
      ...channel,
      ...generated,
    };
  });
}

async function buildSnapshot() {
  const payload = await Promise.all(channels.map((channel) => toLivePayload(channel)));
  return {
    type: "live_manifest_update",
    generatedAt: new Date().toISOString(),
    data: payload,
  };
}

app.get("/health", async (_req, res) => {
  const conn = await connectToDb();
  const dbHealthy = conn ? "ok" : "degraded";
  res.json({
    ok: true,
    service: "nextstream-live-manifest-service",
    database: dbHealthy,
    channels: channels.length,
  });
});

app.get("/api/live/channels", async (_req, res) => {
  const snapshot = await buildSnapshot();
  res.json(snapshot);
});

app.post("/api/live/channels/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const channel = channels.find((item) => item.id === id);

  if (!channel) {
    return res.status(404).json({ message: "Channel not found" });
  }

  if (!["IsLive", "Upcoming", "Ended"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  channel.status = status;
  return res.json({ ok: true, channel });
});

const wss = new WebSocketServer({
  server,
  path: "/ws/live",
});

async function pushToAllClients() {
  if (wss.clients.size === 0) return;

  try {
    const snapshot = await buildSnapshot();
    const encoded = JSON.stringify(snapshot);

    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(encoded);
      }
    }
  } catch (error) {
    console.error("WebSocket push failed:", error);
  }
}

wss.on("connection", async (socket) => {
  try {
    socket.send(JSON.stringify(await buildSnapshot()));
  } catch (error) {
    socket.send(
      JSON.stringify({
        type: "error",
        message: "Failed to generate initial manifest snapshot",
      })
    );
  }

  socket.on("message", (raw) => {
    // Keep protocol simple: clients can send ping text to verify liveness.
    if (String(raw).trim().toLowerCase() === "ping") {
      socket.send(JSON.stringify({ type: "pong", at: Date.now() }));
    }
  });
});

setInterval(pushToAllClients, PUSH_INTERVAL_MS);

initializeChannels().then(() => {
  server.listen(PORT, () => {
    console.log(`[nextstream-live] listening on http://localhost:${PORT}`);
    console.log(`[nextstream-live] ws endpoint ws://localhost:${PORT}/ws/live`);
  });
}).catch((err) => {
  console.error("[backend] Failed to initialize:", err);
  process.exit(1);
});
