import express from 'express';
import { getNGOs, getNGOById, verifyNGO } from '../controllers/ngoController.js';
import protect from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getNGOs);
router.get('/:id', getNGOById);
router.put('/:id/verify', protect, authorizeRoles('admin'), verifyNGO);

export default router;
