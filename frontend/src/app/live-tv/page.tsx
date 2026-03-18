import { LiveManifestBoard } from "@/components/nextstream/LiveManifestBoard";

export default function LiveTvPage() {
  return (
    <main className="pt-5">
      <div className="mb-4">
        <div className="text-2xl font-black tracking-tight">Live TV</div>
        <div className="mt-1 text-sm text-white/65">
          Backend-generated signed manifest URLs pushed in real time via WebSockets.
        </div>
      </div>

      <LiveManifestBoard />
    </main>
  );
}

