import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { auth } from '../middleware/authMiddleware.js';
import { certificationUpload } from '../middleware/uploadMiddleware.js';
import authRateLimiter from '../middleware/rateLimiter.js';

const router = express.Router();

// Multipart registration route (handles certification_doc upload for NGO)
router.post('/register', authRateLimiter, certificationUpload.single('certification_doc'), register);

// Login route
router.post('/login', authRateLimiter, login);

// Session check
router.get('/me', auth(), getMe);

export default router;
