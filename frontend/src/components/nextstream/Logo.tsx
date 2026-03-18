import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2">
      <span
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in srgb, var(--crimson) 90%, black), rgba(255,255,255,0.06))",
          boxShadow: "0 12px 44px rgba(229, 9, 20, 0.22)",
        }}
      >
        <span className="text-sm font-black tracking-tight">NS</span>
      </span>
      <span className="text-base font-semibold tracking-tight">
        Next<span className="text-[color:var(--crimson)]">Stream</span>
      </span>
    </Link>
  );
}

