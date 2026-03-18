import { Router } from "express";

import { postRegistrationWelcomeController } from "../controllers/auth.controller.js";
import { createPremiumCheckoutController } from "../controllers/billing.controller.js";
import { summarizeTranscriptController } from "../controllers/ai.controller.js";
import {
  enqueueSubtitleGenerationController,
  getSubtitleJobStatusController,
} from "../controllers/subtitles.controller.js";
import { updateLiveStreamStatusController } from "../controllers/liveStream.controller.js";

const router = Router();

router.post("/auth/post-registration-welcome", postRegistrationWelcomeController);
router.post("/billing/premium-checkout", createPremiumCheckoutController);
router.post("/ai/live-summary", summarizeTranscriptController);
router.post("/subtitles/jobs", enqueueSubtitleGenerationController);
router.get("/subtitles/jobs/:transcriptId", getSubtitleJobStatusController);
router.patch("/live/:id/status", updateLiveStreamStatusController);

export default router;
