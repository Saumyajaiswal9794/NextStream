"use client";

import { useEffect, useMemo, useState } from "react";

import type {
  LiveManifestChannel,
  LiveManifestMessage,
  LiveManifestUpdateMessage,
} from "@/lib/live/types";

const defaultWsUrl = "ws://localhost:4001/ws/live";

function secondsUntil(expUnixSec: number) {
  return Math.max(0, expUnixSec - Math.floor(Date.now() / 1000));
}

function statusClass(status: string) {
  if (status === "IsLive") return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
  if (status === "Upcoming") return "bg-amber-500/20 text-amber-300 border-amber-500/40";
  return "bg-zinc-500/20 text-zinc-300 border-zinc-500/40";
}

export function LiveManifestBoard() {
  const [channels, setChannels] = useState<LiveManifestChannel[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsUrl = process.env.NEXT_PUBLIC_LIVE_WS_URL || defaultWsUrl;

  useEffect(() => {
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setConnected(true);
      setError(null);
      socket.send("ping");
    };

    socket.onclose = () => {
      setConnected(false);
    };

    socket.onerror = () => {
      setError("WebSocket connection failed. Ensure backend live service is running.");
    };

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(String(event.data)) as LiveManifestMessage;

        if (parsed.type === "live_manifest_update") {
          const update = parsed as LiveManifestUpdateMessage;
          setChannels(update.data);
          return;
        }

        if (parsed.type === "error") {
          setError(parsed.message);
        }
      } catch {
        setError("Received invalid payload from live service.");
      }
    };

    return () => socket.close();
  }, [wsUrl]);

  const sorted = useMemo(
    () => [...channels].sort((a, b) => (a.status === "IsLive" ? -1 : 1) - (b.status === "IsLive" ? -1 : 1)),
    [channels]
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold">Live Manifest Feed</h2>
          <p className="text-xs text-white/60">Real-time temporary CloudFront HLS URLs from backend WebSocket push.</p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            connected
              ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/20 text-rose-300"
          }`}
        >
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      {error ? <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {sorted.map((channel) => (
          <article key={channel.id} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-white">{channel.title}</h3>
              <span className={`rounded-full border px-2 py-0.5 text-xs ${statusClass(channel.status)}`}>{channel.status}</span>
            </div>

            <div className="space-y-2 text-xs text-white/70">
              <p>
                <span className="text-white/50">Stream key:</span> {channel.streamKey}
              </p>
              <p>
                <span className="text-white/50">Expires in:</span> {secondsUntil(channel.expiresAt)}s
              </p>
              <p className="break-all rounded-lg border border-white/10 bg-black/30 p-2 font-mono text-[11px] leading-relaxed text-cyan-200">
                {channel.manifestUrl}
              </p>
            </div>
          </article>
        ))}

        {sorted.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/60">
            Waiting for first live manifest payload from the backend service.
          </div>
        ) : null}
      </div>
    </div>
  );
}
