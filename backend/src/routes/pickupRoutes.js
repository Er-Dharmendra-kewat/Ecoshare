import express from 'express';
import {
  getPickups,
  getPickupById,
  schedulePickup,
  updatePickupStatus,
} from '../controllers/pickupController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getPickups);
router.get('/:id', protect, getPickupById);
router.post('/', protect, schedulePickup);
router.put('/:id/status', protect, updatePickupStatus);

export default router;
