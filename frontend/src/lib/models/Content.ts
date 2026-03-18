import mongoose, { type InferSchemaType, type Model, type Types } from "mongoose";

export enum ContentType {
  MOVIE = "MOVIE",
  SERIES = "SERIES",
  LIVE = "LIVE",
}

export enum StreamStatus {
  IsLive = "IsLive",
  Upcoming = "Upcoming",
  Ended = "Ended",
}

const EpisodeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    durationSec: { type: Number, required: true, min: 1 },
    videoSource: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const SeasonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    seasonNumber: { type: Number, required: true, min: 1 },
    episodes: { type: [EpisodeSchema], default: [] },
  },
  { _id: false }
);

const LiveSchema = new mongoose.Schema(
  {
    streamStatus: {
      type: String,
      enum: Object.values(StreamStatus),
      required: true,
    },
    streamKey: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const SeriesSchema = new mongoose.Schema(
  {
    seasons: { type: [SeasonSchema], default: [] },
  },
  { _id: false }
);

const MovieSchema = new mongoose.Schema(
  {
    runtimeSec: { type: Number, min: 1 },
  },
  { _id: false }
);

const ContentSchema = new mongoose.Schema(
  {
    type: { type: String, enum: Object.values(ContentType), required: true, index: true },

    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, required: true, trim: true },

    genres: { type: [String], default: [] },
    maturityRating: { type: String, default: "PG-13" },

    year: { type: Number, min: 1900 },
    language: { type: String, default: "English" },

    posterUrl: { type: String, required: true, trim: true },
    backdropUrl: { type: String, required: true, trim: true },

    trailerUrl: { type: String, trim: true }, // mp4 preferred for autoplay in Hero
    videoSource: { type: String, trim: true }, // for MOVIE/LIVE main playback (HLS recommended)

    // Type-specific payloads
    movie: { type: MovieSchema, default: undefined },
    series: { type: SeriesSchema, default: undefined },
    live: { type: LiveSchema, default: undefined },

    // Lightweight UX fields
    featuredScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ContentSchema.pre("validate", function () {
  if (this.type === ContentType.MOVIE) {
    this.movie = this.movie ?? ({} as any);
    this.series = undefined;
    this.live = undefined;
    return;
  }

  if (this.type === ContentType.SERIES) {
    this.series = this.series ?? ({ seasons: [] } as any);
    this.movie = undefined;
    this.live = undefined;
    return;
  }

  if (this.type === ContentType.LIVE) {
    this.live = this.live ?? ({ streamStatus: StreamStatus.Upcoming, streamKey: "changeme" } as any);
    this.movie = undefined;
    this.series = undefined;
  }
});

export type ContentDoc = InferSchemaType<typeof ContentSchema> & {
  _id: Types.ObjectId;
};

export const ContentModel: Model<ContentDoc> =
  (mongoose.models.Content as Model<ContentDoc>) || mongoose.model<ContentDoc>("Content", ContentSchema);

