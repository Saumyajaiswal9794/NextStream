"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

import type { MockContent } from "@/lib/mock/content";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ContentCard({ item }: { item: MockContent }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <motion.button
          whileHover={{ y: -4 }}
          className="group relative w-[170px] flex-none overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left md:w-[220px]"
        >
          <div className="relative aspect-[2/3] w-full">
            <Image
              src={item.posterUrl}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              sizes="(max-width: 768px) 170px, 220px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-85" />
            <div className="absolute bottom-3 left-3 right-3">
              <div className="line-clamp-2 text-sm font-semibold tracking-tight">{item.title}</div>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-white/65">
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5">{item.type}</span>
                <span>{item.year}</span>
              </div>
            </div>
          </div>
        </motion.button>
      </DialogTrigger>

      <DialogContent className="p-0 overflow-hidden">
        <div className="relative">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${item.backdropUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "saturate(1.05) contrast(1.05)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/15" />
          <div className="relative p-5 md:p-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black tracking-tight">{item.title}</DialogTitle>
              <DialogDescription className="max-w-xl">{item.description}</DialogDescription>
            </DialogHeader>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/65">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{item.type}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                {item.genres.join(" • ")}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{item.maturityRating}</span>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button className="inline-flex items-center gap-2 rounded-2xl bg-[color:var(--crimson)] px-4 py-3 text-sm font-semibold text-white hover:brightness-110">
                <Play className="h-4 w-4" />
                Play
              </button>
              <button className="inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">
                Add to list
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

