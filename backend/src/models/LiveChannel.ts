import mongoose from "mongoose";

export type LiveStatus = "Started" | "Upcoming" | "Ended";

const LiveChannelSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    streamKey: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Started", "Upcoming", "Ended"],
      default: "Upcoming",
    },
    ownerPhoneNumber: { type: String, trim: true },
  },
  { timestamps: true }
);

export const LiveChannelModel =
  (mongoose.models.LiveChannel as mongoose.Model<any>) ||
  mongoose.model("LiveChannel", LiveChannelSchema);

export const defaultChannels = [
  {
    id: "channel-1",
    title: "Crimson Arena Live",
    streamKey: "ns_live_crimson_arena",
    status: "Started",
  },
  {
    id: "channel-2",
    title: "Midnight Market Live",
    streamKey: "ns_live_midnight_market",
    status: "Upcoming",
  },
];
