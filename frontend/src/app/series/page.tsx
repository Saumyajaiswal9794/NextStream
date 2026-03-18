import { CarouselRow } from "@/components/nextstream/CarouselRow";
import { mockContent } from "@/lib/mock/content";
import { ContentType } from "@/lib/models/Content";

export default function SeriesPage() {
  const series = mockContent.filter((c) => c.type === ContentType.SERIES);
  const scifi = series.filter((c) => c.genres.includes("Sci-Fi"));
  const horror = series.filter((c) => c.genres.includes("Horror"));

  return (
    <main className="pt-5">
      <div className="mb-4">
        <div className="text-2xl font-black tracking-tight">Web Series</div>
        <div className="mt-1 text-sm text-white/65">Seasons and episodes — built for binge sessions.</div>
      </div>

      <CarouselRow title="All Series" items={series} />
      <CarouselRow title="Sci-Fi Series" items={scifi} />
      <CarouselRow title="Horror Series" items={horror} />
    </main>
  );
}

