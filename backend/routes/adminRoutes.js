import express from "express";
import {
  getUsers,
  getPendingNgos,
  getNgoRegistrationDocument,
  approveNgo,
  rejectNgo,
  blockUser,
  unblockUser,
  deleteUser,
  getStats,
  getAllDonationsAdmin,
  expireDonationsNow,
  adminDeleteDonation,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { rejectNgoSchema } from "../validators/authValidators.js";

const router = express.Router();

// Every admin route requires a valid JWT AND role === "admin"
router.use(protect, authorizeRoles("admin"));

router.get("/users", getUsers);
router.get("/stats", getStats);
router.get("/donations", getAllDonationsAdmin);
router.put("/donations/expire", expireDonationsNow);
router.delete("/donations/:id", adminDeleteDonation);
router.get("/ngos/pending", getPendingNgos);
router.get("/ngos/:id/document", getNgoRegistrationDocument);
router.put("/ngos/:id/approve", approveNgo);
router.put("/ngos/:id/reject", validate(rejectNgoSchema), rejectNgo);
router.put("/users/:id/block", blockUser);
router.put("/users/:id/unblock", unblockUser);
router.delete("/users/:id", deleteUser);

export default router;
