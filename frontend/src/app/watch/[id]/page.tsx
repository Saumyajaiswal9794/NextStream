import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { connectToDb } from "@/lib/db";
import { Movie, type IMovie } from "@/models/Movie";

type WatchPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function WatchPage({ params }: WatchPageProps) {
  const { id } = await params;

  await connectToDb();

  const doc = await Movie.findById(id).lean<IMovie>().exec();

  if (!doc) {
    notFound();
  }

  const movie = doc as IMovie & {
    videoUrl?: string;
    genres?: string[];
  };

  const videoUrl =
    movie.videoUrl ??
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

  const genres: string[] =
    movie.genres && movie.genres.length > 0
      ? movie.genres
      : movie.genre
        ? [movie.genre]
        : [];

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80 hover:bg-white/10"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-10">
        <div className="overflow-hidden rounded-2xl bg-black">
          <video
            src={videoUrl}
            controls
            autoPlay
            className="h-auto w-full"
          />
        </div>

        <section className="mt-6 space-y-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              {movie.title}
            </h1>
            {movie.description ? (
              <p className="mt-2 max-w-3xl text-sm text-white/70 md:text-base">
                {movie.description}
              </p>
            ) : null}
          </div>

          {genres.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 md:text-sm"
                >
                  {g}
                </span>
              ))}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

