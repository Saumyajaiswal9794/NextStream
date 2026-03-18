import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const BASE_URL = "https://api.assemblyai.com/v2";

function headers() {
  if (!env.ASSEMBLYAI_API_KEY) {
    throw new ApiError(500, "AssemblyAI is not configured. Set ASSEMBLYAI_API_KEY.");
  }

  return {
    Authorization: env.ASSEMBLYAI_API_KEY,
    "Content-Type": "application/json",
  };
}

export async function submitSubtitleJobFromS3Url(audioUrl: string) {
  const response = await fetch(`${BASE_URL}/transcript`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      audio_url: audioUrl,
      auto_chapters: false,
      punctuate: true,
      format_text: true,
      speaker_labels: false,
      webhook_url: env.ASSEMBLYAI_WEBHOOK_URL || undefined,
      webhook_auth_header_name: env.ASSEMBLYAI_WEBHOOK_URL ? "X-NextStream-Worker" : undefined,
      webhook_auth_header_value: env.ASSEMBLYAI_WEBHOOK_URL ? "subtitle-job" : undefined,
    }),
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new ApiError(502, "AssemblyAI transcript submission failed", payload);
  }

  return (await response.json()) as { id: string; status: string };
}

export async function getSubtitleJobStatus(transcriptId: string) {
  const response = await fetch(`${BASE_URL}/transcript/${transcriptId}`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new ApiError(502, "AssemblyAI transcript fetch failed", payload);
  }

  return (await response.json()) as {
    id: string;
    status: string;
    text?: string;
    subtitles_vtt?: string;
  };
}
