"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useMotionValue } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { MockContent } from "@/lib/mock/content";
import { cn } from "@/lib/utils";
import { ContentCard } from "@/components/nextstream/ContentCard";

export function CarouselRow({
  title,
  subtitle,
  items,
  className,
}: {
  title: string;
  subtitle?: string;
  items: MockContent[];
  className?: string;
}) {
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.85), behavior: "smooth" });
  };

  return (
    <section className={cn("py-3", className)}>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <div className="text-lg font-semibold tracking-tight">{title}</div>
          {subtitle ? <div className="text-sm text-white/60">{subtitle}</div> : null}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={() => scrollBy(-1)}
            className="glass inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white/80 hover:text-white"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => scrollBy(1)}
            className="glass inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white/80 hover:text-white"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className={cn(
          "ns-scrollbar group relative -mx-4 overflow-x-auto px-4 pb-2 md:-mx-0 md:px-0",
          "scroll-smooth"
        )}
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -500, right: 0 }}
          style={{ x }}
          className="flex gap-3 md:gap-4"
        >
          {items.map((it) => (
            <Link key={it._id} href={`/watch/${it._id}`}>
              <ContentCard item={it} />
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

