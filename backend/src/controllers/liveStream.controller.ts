import { LiveChannelModel } from "../models/LiveChannel.js";
import { sendLiveStartedSms } from "../services/twilio.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { connectToDb } from "../lib/db.js";

export const updateLiveStreamStatusController = asyncHandler(async (req, res) => {
  const { id } = req.params as { id: string };
  const { status } = req.body as { status: "Started" | "Upcoming" | "Ended" };

  if (!id || !status || !["Started", "Upcoming", "Ended"].includes(status)) {
    throw new ApiError(400, "Missing channel id or status");
  }

  const db = await connectToDb();
  if (!db) {
    throw new ApiError(503, "MongoDB is unavailable");
  }

  const channel = await LiveChannelModel.findOneAndUpdate(
    { id },
    { status },
    { new: true }
  ).lean();

  if (!channel) {
    throw new ApiError(404, "Live channel not found");
  }

  if (status === "Started" && channel.ownerPhoneNumber) {
    await sendLiveStartedSms(channel.ownerPhoneNumber, channel.title);
  }

  res.status(200).json({ ok: true, channel });
});
