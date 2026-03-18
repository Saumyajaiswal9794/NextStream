import { CarouselRow } from "@/components/nextstream/CarouselRow";
import { mockContent } from "@/lib/mock/content";
import { ContentType } from "@/lib/models/Content";

export default function MoviesPage() {
  const movies = mockContent.filter((c) => c.type === ContentType.MOVIE);
  const action = movies.filter((c) => c.genres.includes("Action"));
  const scifi = movies.filter((c) => c.genres.includes("Sci-Fi"));
  const horror = movies.filter((c) => c.genres.includes("Horror"));

  return (
    <main className="pt-5">
      <div className="mb-4">
        <div className="text-2xl font-black tracking-tight">Movies</div>
        <div className="mt-1 text-sm text-white/65">Blockbusters, indies, and premium picks.</div>
      </div>

      <CarouselRow title="All Movies" items={movies} />
      <CarouselRow title="Action Movies" items={action} />
      <CarouselRow title="Sci-Fi Movies" items={scifi} />
      <CarouselRow title="Horror Movies" items={horror} />
    </main>
  );
}

