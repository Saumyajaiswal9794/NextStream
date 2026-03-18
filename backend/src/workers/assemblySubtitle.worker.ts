import { submitSubtitleJobFromS3Url } from "../services/assemblyai.service.js";

export async function processSubtitleGenerationJob(params: {
  fileUrl: string;
  contentId?: string;
}) {
  // In production, this function should be invoked by a queue worker (BullMQ/SQS).
  const job = await submitSubtitleJobFromS3Url(params.fileUrl);
  return {
    contentId: params.contentId,
    transcriptId: job.id,
    status: job.status,
  };
}
