import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { getSubtitleJobStatus } from "../services/assemblyai.service.js";
import { processSubtitleGenerationJob } from "../workers/assemblySubtitle.worker.js";

export const enqueueSubtitleGenerationController = asyncHandler(async (req, res) => {
  const { fileUrl, contentId } = req.body as { fileUrl?: string; contentId?: string };

  if (!fileUrl) {
    throw new ApiError(400, "fileUrl is required (S3 object URL)");
  }

  const job = await processSubtitleGenerationJob({ fileUrl, contentId });
  res.status(202).json({ ok: true, job });
});

export const getSubtitleJobStatusController = asyncHandler(async (req, res) => {
  const { transcriptId } = req.params as { transcriptId: string };
  if (!transcriptId) {
    throw new ApiError(400, "transcriptId is required");
  }

  const status = await getSubtitleJobStatus(transcriptId);
  res.status(200).json({ ok: true, status });
});
