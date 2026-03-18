"use client";

import Link from "next/link";
import { Search, Sparkles } from "lucide-react";

import { Logo } from "@/components/nextstream/Logo";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/movies", label: "Movies" },
  { href: "/series", label: "Web Series" },
  { href: "/live-tv", label: "Live TV" },
] as const;

export function TopNav({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-white/10 bg-black/40 backdrop-blur-xl",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4">
          <Logo />
          <nav className="hidden items-center gap-3 md:flex">
            {navItems.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className="rounded-full px-3 py-1.5 text-sm text-white/75 hover:text-white hover:bg-white/5"
              >
                {it.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:flex glass items-center gap-2 rounded-full px-3 py-2">
            <Search className="h-4 w-4 text-white/70" />
            <input
              placeholder="Search titles, genres, live…"
              className="w-[260px] bg-transparent text-sm text-white placeholder:text-white/45 outline-none"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <button className="glass inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm text-white/80 hover:text-white">
                <Sparkles className="h-4 w-4 text-[color:var(--crimson)]" />
                <span className="hidden sm:inline">For You</span>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end">
              <div className="text-sm font-semibold tracking-tight">Curated Picks</div>
              <div className="mt-1 text-sm text-white/70">
                Recommendations are mocked for now. Next step: hook this to MongoDB and user profiles.
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <span className="text-xs text-white/70">Theme</span>
                <span className="text-xs font-medium text-white">Midnight / Crimson</span>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}

