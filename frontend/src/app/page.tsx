import { CarouselRow } from "@/components/nextstream/CarouselRow";
import { HeroFeature } from "@/components/nextstream/HeroFeature";
import { connectToDb } from "@/lib/db";
import { mockContent } from "@/lib/mock/content";
import { ContentType, StreamStatus, type ContentDoc, ContentModel } from "@/lib/models/Content";
import type { MockContent } from "@/lib/mock/content";

export default async function Home() {
  let allContent: MockContent[] = mockContent;

  try {
    // 1. Establish database connection
    await connectToDb();

    // 2. Fetch all content from MongoDB
    // .lean() makes the query faster by returning plain JS objects instead of full Mongoose documents
    const docs = (await ContentModel.find({}).lean()) as ContentDoc[];

    // Normalize _id to string so it matches MockContent (and UI components)
    allContent = docs.map((doc: ContentDoc) => ({
      ...(doc as any),
      _id: doc._id.toString(),
    }));
  } catch {
    // Development fallback: if MongoDB is unavailable, keep UI functional using mock data.
    allContent = mockContent;
  }

  // 3. Logic for Hero/Featured section
  const featured = [...allContent].sort((a, b) => (b.featuredScore ?? 0) - (a.featuredScore ?? 0))[0];

  // 4. Filtering logic (Now using database results)
  const liveNow = allContent.filter(
    (c) => c.type === ContentType.LIVE && c.live?.streamStatus === StreamStatus.IsLive
  );
  
  const bingeSeries = allContent.filter((c) => c.type === ContentType.SERIES);
  const newBlockbusters = allContent.filter((c) => c.type === ContentType.MOVIE).slice(0, 12);

  const action = allContent.filter((c) => c.genres?.includes("Action"));
  const scifi = allContent.filter((c) => c.genres?.includes("Sci-Fi"));
  const horror = allContent.filter((c) => c.genres?.includes("Horror"));

  // Note: Continue Watching logic will eventually need a 'History' collection in MongoDB
  // For now, we are filtering the live database content to match your UI structure
  const trending = [...allContent].sort((a, b) => (b.featuredScore ?? 0) - (a.featuredScore ?? 0));

  return (
    <main className="pt-5">
      <div className="grid gap-4">
        {featured ? <HeroFeature item={featured} /> : null}
      </div>

      <div className="mt-6 grid gap-2">
        {liveNow.length > 0 && (
          <CarouselRow
            title="Breaking News: Live Now"
            subtitle="Current broadcasts with the lowest latency."
            items={liveNow}
          />
        )}
        
        <CarouselRow
          title="Trending Across NextStream"
          subtitle="Real-time popular picks from our database."
          items={trending}
        />

        <CarouselRow 
          title="Binge-Worthy Series" 
          subtitle="Seasons, episodes, and deep cuts." 
          items={bingeSeries} 
        />

        <CarouselRow 
          title="New Blockbusters" 
          subtitle="Fresh releases and premium picks." 
          items={newBlockbusters} 
        />

        {action.length > 0 && (
          <CarouselRow title="Action" subtitle="High intensity, higher stakes." items={action} />
        )}

        {scifi.length > 0 && (
          <CarouselRow title="Sci-Fi" subtitle="Signals, stars, and strange worlds." items={scifi} />
        )}

        {horror.length > 0 && (
          <CarouselRow title="Horror" subtitle="Atmosphere-first nightmares." items={horror} />
        )}
      </div>
    </main>
  );
}