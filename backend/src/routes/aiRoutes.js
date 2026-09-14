import express from 'express';
import {
  analyzeImage,
  extractOcr,
  chatWithAssistant,
} from '../controllers/aiController.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/image-recognition', protect, upload.single('image'), analyzeImage);
router.post('/ocr', protect, upload.single('image'), extractOcr);
router.post('/chat', protect, chatWithAssistant);

export default router;
