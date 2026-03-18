import { ContentType, StreamStatus, type ContentDoc } from "@/lib/models/Content";

// Note: These are mocked items for the UI. Swap with DB queries later.
// Public demo sources:
// - HLS: https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
// - MP4 trailer: https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4

export type MockContent = Omit<ContentDoc, "_id"> & { _id: string };

const HLS_DEMO = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
const MP4_DEMO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const mockContent: MockContent[] = [
  // LIVE
  {
    _id: "live-1",
    type: ContentType.LIVE,
    title: "NextStream Live: Crimson Arena",
    slug: "crimson-arena-live",
    description: "Live esports coverage with studio-grade production and real-time highlights.",
    genres: ["Action", "News"],
    maturityRating: "TV-14",
    year: 2026,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: HLS_DEMO,
    live: { streamStatus: StreamStatus.IsLive, streamKey: "ns_live_crimson_arena" },
    movie: undefined,
    series: undefined,
    featuredScore: 98,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,
  {
    _id: "live-2",
    type: ContentType.LIVE,
    title: "Midnight Market — Live",
    slug: "midnight-market-live",
    description: "A live city-cam stream with curated shots and ambient audio.",
    genres: ["Sci-Fi"],
    maturityRating: "PG",
    year: 2026,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: HLS_DEMO,
    live: { streamStatus: StreamStatus.Upcoming, streamKey: "ns_live_midnight_market" },
    movie: undefined,
    series: undefined,
    featuredScore: 74,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,

  // SERIES
  {
    _id: "series-1",
    type: ContentType.SERIES,
    title: "Neon Protocol",
    slug: "neon-protocol",
    description: "A cyber-noir web series where every episode unlocks a new layer of the signal.",
    genres: ["Sci-Fi", "Horror"],
    maturityRating: "TV-MA",
    year: 2025,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: undefined,
    series: {
      seasons: [
        {
          title: "Season 1",
          seasonNumber: 1,
          episodes: [
            { title: "Handshake", durationSec: 1320, videoSource: HLS_DEMO },
            { title: "Ghost Packet", durationSec: 1385, videoSource: HLS_DEMO },
            { title: "Blacksite", durationSec: 1450, videoSource: HLS_DEMO },
          ],
        },
        {
          title: "Season 2",
          seasonNumber: 2,
          episodes: [
            { title: "Cold Start", durationSec: 1410, videoSource: HLS_DEMO },
            { title: "Root Access", durationSec: 1502, videoSource: HLS_DEMO },
          ],
        },
      ],
    },
    movie: undefined,
    live: undefined,
    featuredScore: 92,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,
  {
    _id: "series-2",
    type: ContentType.SERIES,
    title: "The Vault House",
    slug: "the-vault-house",
    description: "Found footage meets slow-burn dread inside a mansion that rewrites memory.",
    genres: ["Horror"],
    maturityRating: "TV-MA",
    year: 2026,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1505852679233-d9fd70aff56d?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: undefined,
    series: {
      seasons: [
        {
          title: "Season 1",
          seasonNumber: 1,
          episodes: [
            { title: "Doorway", durationSec: 1240, videoSource: HLS_DEMO },
            { title: "The Tape", durationSec: 1305, videoSource: HLS_DEMO },
          ],
        },
      ],
    },
    movie: undefined,
    live: undefined,
    featuredScore: 80,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,

  // MOVIES
  {
    _id: "movie-1",
    type: ContentType.MOVIE,
    title: "Crimson Zero",
    slug: "crimson-zero",
    description: "A high-octane blockbuster chase across a city that never sleeps.",
    genres: ["Action"],
    maturityRating: "PG-13",
    year: 2026,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: HLS_DEMO,
    movie: { runtimeSec: 7020 },
    series: undefined,
    live: undefined,
    featuredScore: 96,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,
  {
    _id: "movie-2",
    type: ContentType.MOVIE,
    title: "Starforge Drift",
    slug: "starforge-drift",
    description: "A salvage crew finds a derelict ship… and an impossible message.",
    genres: ["Sci-Fi"],
    maturityRating: "PG-13",
    year: 2025,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: HLS_DEMO,
    movie: { runtimeSec: 6480 },
    series: undefined,
    live: undefined,
    featuredScore: 88,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,
  {
    _id: "movie-3",
    type: ContentType.MOVIE,
    title: "Nightglass",
    slug: "nightglass",
    description: "A psychological thriller told through reflections and fractured timelines.",
    genres: ["Horror", "Sci-Fi"],
    maturityRating: "R",
    year: 2024,
    language: "English",
    posterUrl: "https://images.unsplash.com/photo-1517602302552-471fe67acf66?auto=format&fit=crop&w=800&q=60",
    backdropUrl: "https://images.unsplash.com/photo-1517602302552-471fe67acf66?auto=format&fit=crop&w=2400&q=60",
    trailerUrl: MP4_DEMO,
    videoSource: HLS_DEMO,
    movie: { runtimeSec: 6060 },
    series: undefined,
    live: undefined,
    featuredScore: 77,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any,
];

export const continueWatchingMock = [
  { contentId: "series-1", label: "S2:E1 • Cold Start", progress: 0.32 },
  { contentId: "movie-2", label: "01:12:44 remaining", progress: 0.58 },
  { contentId: "series-2", label: "S1:E2 • The Tape", progress: 0.12 },
];

