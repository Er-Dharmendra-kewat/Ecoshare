import express from 'express';
import {
  analyzeImage,
  extractOcr,
  chatWithAssistant,
} from '../controllers/aiController.js';
import protect from '../middleware/authMiddleware.js';
import { aiUpload } from '../middleware/uploadMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(aiRateLimiter);

router.post('/image-recognition', protect, aiUpload.single('image'), analyzeImage);
router.post('/ocr', protect, aiUpload.single('image'), extractOcr);
router.post('/chat', protect, chatWithAssistant);

export default router;
