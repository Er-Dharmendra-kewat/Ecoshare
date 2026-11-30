import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadDonationImage } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createDonationSchema, updateDonationSchema } from "../validators/donationValidators.js";
import { requireApprovedNgo } from "../middleware/ngoApprovedMiddleware.js";
import {
  createDonation,
  getMyDonations,
  getDonationById,
  updateDonation,
  deleteDonation,
  getAllDonations,
  claimDonation,
  collectDonation,
  getMyClaims,
  getDonorStats,
  getNgoStats,
} from "../controllers/donationController.js";
import { getTravelInfo } from "../controllers/mapsController.js";

const router = express.Router();

// GET /api/donations  — NGO / admin browse (approved NGOs only)
router.get(
  "/",
  protect,
  authorizeRoles("ngo", "admin"),
  requireApprovedNgo,
  getAllDonations
);

// GET /api/donations/my  — donor's own donation history
// NOTE: static paths must come BEFORE "/:id"
router.get("/my", protect, authorizeRoles("donor"), getMyDonations);
router.get("/stats/donor", protect, authorizeRoles("donor"), getDonorStats);
router.get(
  "/stats/ngo",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  getNgoStats
);

router.get(
  "/claimed/mine",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  getMyClaims
);

router.get(
  "/:id",
  protect,
  authorizeRoles("donor", "ngo", "admin"),
  requireApprovedNgo,
  getDonationById
);

router.get(
  "/:id/travel",
  protect,
  authorizeRoles("ngo", "admin"),
  requireApprovedNgo,
  getTravelInfo
);

router.post(
  "/:id/claim",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  claimDonation
);

router.put(
  "/:id/collect",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  collectDonation
);

// POST /api/donations  — create donation (image upload optional)
// uploadDonationImage runs BEFORE validate because Multer must parse the
// multipart body first so Zod can then validate the text fields in req.body
router.post(
  "/",
  protect,
  authorizeRoles("donor"),
  uploadDonationImage,
  validate(createDonationSchema),
  createDonation
);

// PUT /api/donations/:id  — update donation (optional image replacement)
router.put(
  "/:id",
  protect,
  authorizeRoles("donor"),
  uploadDonationImage,
  validate(updateDonationSchema),
  updateDonation
);

// DELETE /api/donations/:id
router.delete("/:id", protect, authorizeRoles("donor"), deleteDonation);

export default router;
