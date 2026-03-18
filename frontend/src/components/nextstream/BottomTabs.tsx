"use client";

import Link from "next/link";
import { Clapperboard, Home, RadioTower, Tv } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies", label: "Movies", icon: Clapperboard },
  { href: "/series", label: "Series", icon: Tv },
  { href: "/live-tv", label: "Live", icon: RadioTower },
] as const;

export function BottomTabs() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/55 backdrop-blur-xl md:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-4 px-2 py-2">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className="flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs text-white/70 hover:text-white"
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

