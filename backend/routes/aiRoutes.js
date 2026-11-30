import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { requireApprovedNgo } from "../middleware/ngoApprovedMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { uploadAiImage } from "../middleware/aiUploadMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";
import { chatSearchSchema } from "../validators/aiValidators.js";
import { analyzeImage, chatSearch } from "../controllers/aiController.js";

const router = express.Router();

// Donor: send a photo, get structured listing fields back
router.post(
  "/analyze-image",
  protect,
  authorizeRoles("donor"),
  aiRateLimiter,
  uploadAiImage,
  analyzeImage
);

// NGO: natural language → MongoDB filters → matching donations
router.post(
  "/chat-search",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  aiRateLimiter,
  validate(chatSearchSchema),
  chatSearch
);

export default router;
