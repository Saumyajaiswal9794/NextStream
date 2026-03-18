import mongoose from "mongoose";

const LiveChannelSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    streamKey: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["IsLive", "Upcoming", "Ended"],
      default: "Upcoming",
    },
  },
  { timestamps: true }
);

export const LiveChannel =
  mongoose.models.LiveChannel ||
  mongoose.model("LiveChannel", LiveChannelSchema);

// Default seed data — inserted only when the collection is empty.
export const defaultChannels = [
  {
    id: "channel-1",
    title: "Crimson Arena Live",
    streamKey: "ns_live_crimson_arena",
    status: "IsLive",
  },
  {
    id: "channel-2",
    title: "Midnight Market Live",
    streamKey: "ns_live_midnight_market",
    status: "Upcoming",
  },
];
