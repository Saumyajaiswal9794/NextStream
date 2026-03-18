import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { summarizeLiveTranscript } from "../services/openai.service.js";

export const summarizeTranscriptController = asyncHandler(async (req, res) => {
  const { transcript } = req.body as { transcript?: string };

  if (!transcript) {
    throw new ApiError(400, "transcript is required");
  }

  const result = await summarizeLiveTranscript(transcript);

  res.status(200).json({ ok: true, ...result });
});
