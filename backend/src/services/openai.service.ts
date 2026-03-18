import OpenAI from "openai";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

export async function summarizeLiveTranscript(transcript: string) {
  if (!transcript || transcript.trim().length < 20) {
    throw new ApiError(400, "Transcript is too short for summarization.");
  }

  if (!openai) {
    throw new ApiError(503, "OpenAI is not configured. Set OPENAI_API_KEY.");
  }

  const completion = await openai.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content:
          "You summarize live stream transcripts for sidebar chat. Keep it concise, factual, and under 5 bullet points.",
      },
      {
        role: "user",
        content: transcript,
      },
    ],
    max_output_tokens: 220,
  });

  const summary = completion.output_text?.trim();
  if (!summary) {
    throw new ApiError(502, "OpenAI returned an empty summary.");
  }

  return { summary };
}
