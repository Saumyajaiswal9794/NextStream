"use client";

import * as React from "react";
import Hls from "hls.js";
import { MessageSquareText, Pause, Play, SkipBack, SkipForward } from "lucide-react";

import { ContentType, StreamStatus } from "@/lib/models/Content";
import type { MockContent } from "@/lib/mock/content";
import { cn } from "@/lib/utils";

function useHls(videoRef: React.RefObject<HTMLVideoElement | null>, src?: string) {
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }

    if (!Hls.isSupported()) {
      video.src = src;
      return;
    }

    const hls = new Hls({ enableWorker: true });
    hls.loadSource(src);
    hls.attachMedia(video);

    return () => {
      hls.destroy();
    };
  }, [videoRef, src]);
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  const m = Math.floor(sec / 60).toString();
  return `${m}:${s}`;
}

export function UniversalPlayer({ content }: { content: MockContent }) {
  const isLive = content.type === ContentType.LIVE;
  const isSeries = content.type === ContentType.SERIES;

  const initialEpisode =
    isSeries && content.series?.seasons?.[0]?.episodes?.[0]
      ? { seasonIdx: 0, episodeIdx: 0 }
      : null;

  const [selected, setSelected] = React.useState(initialEpisode);
  const [playing, setPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);

  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const src = React.useMemo(() => {
    if (isSeries && selected && content.series?.seasons?.[selected.seasonIdx]) {
      return content.series.seasons[selected.seasonIdx].episodes[selected.episodeIdx]?.videoSource;
    }
    return content.videoSource || undefined;
  }, [content, isSeries, selected]);

  useHls(videoRef, src);

  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setCurrentTime(v.currentTime || 0);
    const onMeta = () => setDuration(v.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onSeeking = () => {
      if (!isLive) return;
      // Live: snap back (basic "disable seek" behavior)
      v.currentTime = v.duration || v.currentTime;
    };
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("seeking", onSeeking);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("seeking", onSeeking);
    };
  }, [isLive]);

  const toggle = async () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) await v.play();
    else v.pause();
  };

  const seek = (delta: number) => {
    const v = videoRef.current;
    if (!v || isLive) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
  };

  const setPct = (pct: number) => {
    const v = videoRef.current;
    if (!v || isLive) return;
    v.currentTime = (v.duration || 0) * pct;
  };

  return (
    <div className="grid gap-3 md:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-black">
        <div className="relative">
          <video
            ref={videoRef}
            className="aspect-video w-full bg-black object-contain"
            playsInline
            muted={isLive}
            controls={false}
            preload="metadata"
          />

          <div className="absolute left-3 top-3 flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-[color:var(--crimson)]" />
                LIVE
                <span className="text-white/60">
                  {content.live?.streamStatus === StreamStatus.IsLive ? "Now" : content.live?.streamStatus}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-xs font-semibold text-white">
                {content.type}
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-3">
            <div className="flex items-center gap-2">
              <button
                onClick={toggle}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/15"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>

              <button
                onClick={() => seek(-10)}
                disabled={isLive}
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/15",
                  isLive && "opacity-40 cursor-not-allowed"
                )}
                aria-label="Back 10 seconds"
              >
                <SkipBack className="h-5 w-5" />
              </button>
              <button
                onClick={() => seek(10)}
                disabled={isLive}
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/15",
                  isLive && "opacity-40 cursor-not-allowed"
                )}
                aria-label="Forward 10 seconds"
              >
                <SkipForward className="h-5 w-5" />
              </button>

              <div className="ml-auto hidden items-center gap-2 text-xs text-white/70 md:flex">
                <span>{formatTime(currentTime)}</span>
                <span className="text-white/40">/</span>
                <span>{isLive ? "Live" : formatTime(duration)}</span>
              </div>
            </div>

            <div className="mt-3">
              {isLive ? (
                <div className="h-2 w-full rounded-full bg-white/10">
                  <div className="h-2 w-[92%] rounded-full bg-[color:var(--crimson)]/70" />
                </div>
              ) : (
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={duration ? Math.round((currentTime / duration) * 1000) : 0}
                  onChange={(e) => setPct(Number(e.target.value) / 1000)}
                  className="w-full accent-[color:var(--crimson)]"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {isSeries ? (
          <div className="glass overflow-hidden rounded-3xl">
            <div className="border-b border-white/10 px-4 py-3">
              <div className="text-sm font-semibold tracking-tight">Episodes</div>
              <div className="text-xs text-white/60">Select an episode to play.</div>
            </div>
            <div className="max-h-[420px] overflow-y-auto p-2 ns-scrollbar">
              {content.series?.seasons?.map((s, sIdx) => (
                <div key={sIdx} className="mb-2">
                  <div className="px-2 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
                    {s.title}
                  </div>
                  <div className="grid gap-2">
                    {s.episodes.map((ep, eIdx) => {
                      const active = selected?.seasonIdx === sIdx && selected?.episodeIdx === eIdx;
                      return (
                        <button
                          key={eIdx}
                          onClick={() => setSelected({ seasonIdx: sIdx, episodeIdx: eIdx })}
                          className={cn(
                            "rounded-2xl border px-3 py-2 text-left",
                            active
                              ? "border-[color:var(--crimson)] bg-[color:color-mix(in_srgb,var(--crimson)_20%,black)]"
                              : "border-white/10 bg-white/5 hover:bg-white/8"
                          )}
                        >
                          <div className="text-sm font-semibold">{ep.title}</div>
                          <div className="mt-1 text-xs text-white/60">{Math.round(ep.durationSec / 60)} min</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {isLive ? (
          <div className="glass overflow-hidden rounded-3xl">
            <div className="border-b border-white/10 px-4 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold tracking-tight">Live Chat</div>
                  <div className="text-xs text-white/60">Placeholder UI (coming next).</div>
                </div>
                <MessageSquareText className="h-5 w-5 text-white/70" />
              </div>
            </div>
            <div className="p-4 text-sm text-white/70">
              Chat messages will appear here. For now, this area reserves layout for a real-time chat system.
            </div>
          </div>
        ) : null}

        <div className="glass overflow-hidden rounded-3xl">
          <div className="border-b border-white/10 px-4 py-3">
            <div className="text-sm font-semibold tracking-tight">Now Playing</div>
            <div className="text-xs text-white/60">{content.title}</div>
          </div>
          <div className="p-4 text-sm text-white/70">
            Source: <span className="break-all text-white/85">{src || "—"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

