"use client";

import Link from "next/link";
import { Clapperboard, Home, RadioTower, Tv } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies", label: "Movies", icon: Clapperboard },
  { href: "/series", label: "Series", icon: Tv },
  { href: "/live-tv", label: "Live TV", icon: RadioTower },
] as const;

export function Sidebar({ className }: { className?: string }) {
  return (
    <aside className={cn("hidden md:block", className)}>
      <div className="sticky top-[72px] h-[calc(100vh-72px)] px-4 py-5">
        <div className="glass h-full rounded-3xl p-3">
          <div className="px-3 pb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
            Browse
          </div>
          <nav className="flex flex-col gap-1">
            {items.map((it) => {
              const Icon = it.icon;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl px-3 py-2.5",
                    "text-sm text-white/75 hover:text-white hover:bg-white/5"
                  )}
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10 group-hover:bg-white/8">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-medium">{it.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-sm font-semibold tracking-tight">NextStream Originals</div>
            <div className="mt-1 text-xs text-white/70">
              Premium mock catalog for the dashboard UI.
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[62%] rounded-full bg-[color:var(--crimson)]" />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-white/60">
              <span>Design system</span>
              <span>62%</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

