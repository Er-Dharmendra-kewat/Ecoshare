import express from "express";
import { geocodeAddress } from "../controllers/mapsController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { geocodeAddressSchema } from "../validators/mapsValidators.js";
import { mapsRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post(
  "/geocode",
  protect,
  authorizeRoles("donor"),
  mapsRateLimiter,
  validate(geocodeAddressSchema),
  geocodeAddress
);

export default router;
