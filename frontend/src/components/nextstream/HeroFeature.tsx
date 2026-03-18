"use client";

import { motion } from "framer-motion";
import { Info, Play } from "lucide-react";

import type { MockContent } from "@/lib/mock/content";

export function HeroFeature({ item }: { item: MockContent }) {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/5">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 opacity-80"
          style={{
            backgroundImage: `url(${item.backdropUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "saturate(1.05) contrast(1.05)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent" />
      </div>

      <div className="relative grid gap-6 p-5 md:grid-cols-[1.15fr_0.85fr] md:p-8">
        <div className="flex flex-col justify-end gap-4 pt-36 md:pt-48">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--crimson)", boxShadow: "0 0 0 6px rgba(229,9,20,0.16)" }}
            />
            Featured on NextStream
          </div>

          <h1 className="text-balance text-3xl font-black tracking-tight md:text-5xl">
            {item.title}
          </h1>
          <p className="max-w-2xl text-pretty text-sm leading-6 text-white/75 md:text-base">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {item.type}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {item.maturityRating}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {item.year}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {item.genres.slice(0, 3).join(" • ")}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <motion.button
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[color:var(--crimson)] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_60px_rgba(229,9,20,0.25)] hover:brightness-110"
            >
              <Play className="h-4 w-4" />
              Play
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/10"
            >
              <Info className="h-4 w-4" />
              Details
            </motion.button>
          </div>
        </div>

        <div className="relative hidden md:block">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[color:var(--crimson)]/25 blur-3xl" />
          <div className="absolute right-2 top-2 h-20 w-20 rounded-full bg-white/10 blur-2xl" />

          <div className="glass relative mt-10 overflow-hidden rounded-[28px]">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
            {item.trailerUrl ? (
              <video
                className="h-[320px] w-full object-cover"
                src={item.trailerUrl}
                autoPlay
                playsInline
                muted
                loop
                preload="metadata"
              />
            ) : (
              <div className="flex h-[320px] items-center justify-center text-sm text-white/70">
                Trailer unavailable
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
            <div className="glass rounded-2xl p-3">
              <div className="text-white/55">Audio</div>
              <div className="mt-1 font-semibold">Muted autoplay</div>
            </div>
            <div className="glass rounded-2xl p-3">
              <div className="text-white/55">Quality</div>
              <div className="mt-1 font-semibold">Adaptive</div>
            </div>
            <div className="glass rounded-2xl p-3">
              <div className="text-white/55">Latency</div>
              <div className="mt-1 font-semibold">Low</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

