import mongoose, { Schema, Model, Document } from "mongoose";
import { connectToDb } from "../lib/db";

export interface IMovie extends Document {
  title: string;
  description?: string;
  year?: number;
  genre?: string;
  rating?: number;
  posterUrl?: string;
  backdropUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MovieSchema = new Schema<IMovie>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    year: {
      type: Number,
    },
    genre: {
      type: String,
      trim: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
    },
    posterUrl: {
      type: String,
      trim: true,
    },
    backdropUrl: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Re-use existing model in dev to avoid OverwriteModelError
export const Movie: Model<IMovie> =
  (mongoose.models.Movie as Model<IMovie>) || mongoose.model<IMovie>("Movie", MovieSchema);

export async function getMovieModel() {
  await connectToDb();
  return Movie;
}

