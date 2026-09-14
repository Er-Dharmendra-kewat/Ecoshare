import express from 'express';
import {
  getDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  claimDonation,
} from '../controllers/donationController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDonations);
router.get('/:id', getDonationById);
router.post('/', protect, createDonation);
router.put('/:id', protect, updateDonation);
router.delete('/:id', protect, deleteDonation);
router.post('/:id/claim', protect, claimDonation);

export default router;
