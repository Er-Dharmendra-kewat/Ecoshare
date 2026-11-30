import express from "express";
import {
  register,
  login,
  getMe,
  logout,
  changePassword,
  requestPasswordReset,
  resetPassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { requireApprovedNgo } from "../middleware/ngoApprovedMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimitMiddleware.js";
import { uploadNgoDocument } from "../middleware/ngoDocumentUpload.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authValidators.js";

const router = express.Router();

router.post(
  "/register",
  authRateLimiter,
  uploadNgoDocument,
  validate(registerSchema),
  register
);
router.post("/login", authRateLimiter, validate(loginSchema), login);
router.get("/me", protect, getMe);
router.post("/logout", logout);
router.post(
  "/forgot-password",
  authRateLimiter,
  validate(forgotPasswordSchema),
  requestPasswordReset
);
router.post(
  "/reset-password/:token",
  authRateLimiter,
  validate(resetPasswordSchema),
  resetPassword
);
router.put(
  "/change-password",
  protect,
  validate(changePasswordSchema),
  changePassword
);

// Helper route to verify NGO approval middleware in Stage 1
router.get(
  "/ngo-access-check",
  protect,
  authorizeRoles("ngo"),
  requireApprovedNgo,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "NGO account is approved and ready to access NGO features.",
      user: req.user,
    });
  }
);

export default router;
