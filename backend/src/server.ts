import http from "node:http";

import cors from "cors";
import express from "express";
import { WebSocketServer } from "ws";

import { env } from "./config/env.js";
import { connectToDb } from "./lib/db.js";
import { getCachedManifest, setCachedManifest } from "./lib/cache.js";
import { buildSignedManifestUrl } from "./lib/manifest.js";
import { ApiError } from "./utils/ApiError.js";
import integrationRoutes from "./routes/integration.routes.js";
import { LiveChannelModel, defaultChannels } from "./models/LiveChannel.js";
import { sendLiveStartedSms } from "./services/twilio.service.js";

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: env.FRONTEND_ORIGIN }));
app.use(express.json({ limit: "2mb" }));

// Chrome DevTools probes this path on local servers; return 204 to avoid noisy 404 logs.
app.get("/.well-known/appspecific/com.chrome.devtools.json", (_req, res) => {
  res.status(204).end();
});

app.get("/", (_req, res) => {
  res.status(200).json({
    ok: true,
    service: "nextstream-backend-ts",
    docs: {
      health: "/health",
      liveChannels: "/api/live/channels",
      integrations: "/api/integrations",
      ws: "/ws/live",
    },
  });
});

app.get("/api/integrations", (_req, res) => {
  res.status(200).json({
    ok: true,
    basePath: "/api/integrations",
    routes: [
      { method: "POST", path: "/auth/post-registration-welcome" },
      { method: "POST", path: "/billing/premium-checkout" },
      { method: "POST", path: "/ai/live-summary" },
      { method: "POST", path: "/subtitles/jobs" },
      { method: "GET", path: "/subtitles/jobs/:transcriptId" },
      { method: "PATCH", path: "/live/:id/status" },
    ],
  });
});

app.use("/api/integrations", integrationRoutes);

async function getChannels() {
  const db = await connectToDb();
  if (!db) return defaultChannels;

  const count = await LiveChannelModel.countDocuments();
  if (count === 0) {
    await LiveChannelModel.insertMany(defaultChannels);
  }

  return LiveChannelModel.find().lean();
}

async function toLivePayload(channel: any) {
  const cacheKey = `live:manifest:${channel.streamKey}`;
  const cached = await getCachedManifest(cacheKey);

  if (cached?.manifestUrl && cached?.expiresAt) {
    return {
      ...channel,
      status: channel.status === "Started" ? "IsLive" : channel.status,
      manifestUrl: cached.manifestUrl,
      expiresAt: cached.expiresAt,
    };
  }

  const signed = buildSignedManifestUrl({
    cloudFrontDomain: env.CLOUD_FRONT_DOMAIN,
    streamKey: channel.streamKey,
    secret: env.LIVE_MANIFEST_SIGNING_SECRET,
    ttlSeconds: env.LIVE_MANIFEST_TTL_SECONDS,
  });

  await setCachedManifest(cacheKey, signed, Math.max(env.LIVE_MANIFEST_TTL_SECONDS - 2, 1));

  return {
    ...channel,
    status: channel.status === "Started" ? "IsLive" : channel.status,
    ...signed,
  };
}

async function buildSnapshot() {
  const channels = await getChannels();
  const payload = await Promise.all(channels.map((channel) => toLivePayload(channel)));

  return {
    type: "live_manifest_update",
    generatedAt: new Date().toISOString(),
    data: payload,
  };
}

app.get("/health", async (_req, res) => {
  const db = await connectToDb();
  const dbConnected = Boolean(db);
  const channelCount = dbConnected ? await LiveChannelModel.countDocuments() : defaultChannels.length;

  res.json({
    ok: true,
    service: "nextstream-backend-ts",
    dbConnected,
    channelCount,
  });
});

app.get("/api/live/channels", async (_req, res, next) => {
  try {
    const snapshot = await buildSnapshot();
    res.json(snapshot);
  } catch (error) {
    next(error);
  }
});

app.post("/api/live/channels/:id/status", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status?: "Started" | "Upcoming" | "Ended" };

    if (!status || !["Started", "Upcoming", "Ended"].includes(status)) {
      throw new ApiError(400, "Invalid status. Use Started, Upcoming, or Ended.");
    }

    const db = await connectToDb();
    if (!db) {
      throw new ApiError(503, "MongoDB is unavailable");
    }

    const channel = await LiveChannelModel.findOneAndUpdate({ id }, { status }, { new: true }).lean();
    if (!channel) {
      throw new ApiError(404, "Channel not found");
    }

    if (status === "Started" && channel.ownerPhoneNumber) {
      await sendLiveStartedSms(channel.ownerPhoneNumber, channel.title);
    }

    res.json({ ok: true, channel });
  } catch (error) {
    next(error);
  }
});

const wss = new WebSocketServer({ server, path: "/ws/live" });

wss.on("error", (error: NodeJS.ErrnoException) => {
  if (error?.code === "EADDRINUSE") {
    console.error(
      `[nextstream-backend] port ${env.BACKEND_PORT} is already in use. ` +
        "Another backend instance is already running."
    );
    process.exit(1);
  }

  console.error("[nextstream-backend] websocket server error:", error);
});

async function pushToAllClients() {
  if (wss.clients.size === 0) return;
  const snapshot = await buildSnapshot();
  const payload = JSON.stringify(snapshot);

  for (const client of wss.clients) {
    if (client.readyState === client.OPEN) {
      client.send(payload);
    }
  }
}

wss.on("connection", async (socket) => {
  try {
    socket.send(JSON.stringify(await buildSnapshot()));
  } catch {
    socket.send(JSON.stringify({ type: "error", message: "Unable to generate initial live snapshot" }));
  }

  socket.on("message", (raw) => {
    if (String(raw).trim().toLowerCase() === "ping") {
      socket.send(JSON.stringify({ type: "pong", at: Date.now() }));
    }
  });
});

setInterval(() => {
  void pushToAllClients();
}, env.LIVE_PUSH_INTERVAL_MS);

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({
      ok: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
  }

  return next();
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ ok: false, message: err.message, details: err.details });
  }

  console.error(err);
  return res.status(500).json({ ok: false, message: "Internal server error" });
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error?.code === "EADDRINUSE") {
    console.error(
      `[nextstream-backend] port ${env.BACKEND_PORT} is already in use. ` +
        "Stop the existing process or change BACKEND_PORT in backend/.env.local."
    );
    process.exit(1);
  }

  console.error("[nextstream-backend] server error:", error);
  process.exit(1);
});

server.listen(env.BACKEND_PORT, () => {
  console.log(`[nextstream-backend] listening on http://localhost:${env.BACKEND_PORT}`);
  console.log(`[nextstream-backend] ws endpoint ws://localhost:${env.BACKEND_PORT}/ws/live`);
});
