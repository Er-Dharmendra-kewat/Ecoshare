import Donation from "../models/Donation.js";
import {
  removeStoredUpload,
  storeUpload,
} from "../services/uploadStorageService.js";
import { expireFoodDonations } from "../utils/expireDonations.js";
import { haversineMeters, formatDistance, hasValidPoint } from "../utils/geo.js";
import { notifyUser } from "../services/realtimeService.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const geocodePickupAddress = async (address) => {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key || typeof address !== "string" || address.trim().length < 5) return null;

  try {
    const url =
      "https://maps.googleapis.com/maps/api/geocode/json" +
      `?address=${encodeURIComponent(address.trim())}` +
      `&key=${encodeURIComponent(key)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const data = await response.json();
    if (!response.ok || data.status !== "OK" || !data.results?.[0]) return null;

    const { lat, lng } = data.results[0].geometry.location;
    return hasValidPoint([lng, lat]) ? [lng, lat] : null;
  } catch (error) {
    console.warn("Automatic pickup-address geocoding failed:", error.message);
    return null;
  }
};

const parsePagination = (pageValue, limitValue) => {
  const page = Number(pageValue ?? 1);
  const limit = Number(limitValue ?? 20);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    const error = new Error("Page must be positive and limit must be between 1 and 100.");
    error.statusCode = 400;
    throw error;
  }
  return { page, limit, skip: (page - 1) * limit };
};

/* ─────────────────────────────────────────────────────────────────────────────
   DONOR: Create a new donation
   POST /api/donations
   Body: multipart/form-data (image field + JSON text fields)
───────────────────────────────────────────────────────────────────────────── */
export const createDonation = async (req, res, next) => {
  let uploadedImage;
  try {
    const {
      title,
      category,
      itemType,
      description,
      quantity,
      estimatedMeals,
      expiryDate,
      pickupAddress,
      longitude,
      latitude,
    } = req.body;

    let coordinates = [Number(longitude ?? 0), Number(latitude ?? 0)];
    if (!hasValidPoint(coordinates)) {
      coordinates = (await geocodePickupAddress(pickupAddress)) || [0, 0];
    }

    const donationData = {
      donor: req.user._id,
      title,
      category,
      itemType: itemType || "",
      description: description || "",
      quantity: quantity || "",
      estimatedMeals: category === "food" ? estimatedMeals ?? null : null,
      expiryDate: expiryDate || null,
      pickupAddress,
      location: {
        type: "Point",
        coordinates,
      },
      status: "available",
    };

    if (req.file) {
      uploadedImage = await storeUpload(req.file.buffer, {
        folder: "donations",
        mimetype: req.file.mimetype,
      });
      donationData.imageUrl = uploadedImage.path;
    }

    const donation = await Donation.create(donationData);
    uploadedImage = null;

    return res.status(201).json({
      success: true,
      message: "Donation created successfully.",
      donation,
    });
  } catch (error) {
    if (uploadedImage) {
      try {
        await removeStoredUpload(uploadedImage);
      } catch (cleanupError) {
        console.error("Could not clean up an unused donation image:", cleanupError.message);
      }
    }
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   DONOR: Get all donations by the logged-in donor
   GET /api/donations/my
───────────────────────────────────────────────────────────────────────────── */
export const getMyDonations = async (req, res, next) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const filter = { donor: req.user._id };

    if (status) {
      if (!["available", "claimed", "collected", "expired"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status filter." });
      }
      filter.status = status;
    }
    if (category) {
      if (!["food", "clothes", "books", "furniture", "electronics", "other"].includes(category)) {
        return res.status(400).json({ success: false, message: "Invalid category filter." });
      }
      filter.category = category;
    }

    const pagination = parsePagination(page, limit);

    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .populate("claimedBy", "name organizationName email phone_number"),
      Donation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: donations.length,
      total,
      page: pagination.page,
      pages: Math.ceil(total / pagination.limit),
      donations,
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   PUBLIC / DONOR: Get a single donation by ID
   GET /api/donations/:id
───────────────────────────────────────────────────────────────────────────── */
export const getDonationById = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate("donor", "name email phone address")
      .populate("claimedBy", "name organizationName email phone_number");

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: "Donation not found.",
      });
    }

    if (
      (req.user.role === "donor" && !donation.donor.equals(req.user._id)) ||
      (req.user.role === "ngo" &&
        donation.status !== "available" &&
        !donation.claimedBy?.equals(req.user._id))
    ) {
      return res.status(404).json({
        success: false,
        message: "Donation not found.",
      });
    }

    return res.status(200).json({ success: true, donation });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   DONOR: Update a donation (only allowed when status is "available")
   PUT /api/donations/:id
   Body: multipart/form-data (optional new image + text fields)
───────────────────────────────────────────────────────────────────────────── */
export const updateDonation = async (req, res, next) => {
  let uploadedImage;
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }

    // Only the donor who created it can edit
    if (!donation.donor.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own donations.",
      });
    }

    // Cannot edit a claimed or collected donation
    if (donation.status !== "available") {
      return res.status(400).json({
        success: false,
        message: `Cannot edit a donation that is already "${donation.status}".`,
      });
    }

    const {
      title,
      category,
      itemType,
      description,
      quantity,
      estimatedMeals,
      expiryDate,
      pickupAddress,
      longitude,
      latitude,
    } = req.body;

    // Apply text field updates
    if (title !== undefined) donation.title = title;
    if (category !== undefined) donation.category = category;
    if (itemType !== undefined) donation.itemType = itemType;
    if (description !== undefined) donation.description = description;
    if (quantity !== undefined) donation.quantity = quantity;
    if (estimatedMeals !== undefined) donation.estimatedMeals = estimatedMeals;
    if (category !== undefined && category !== "food") donation.estimatedMeals = null;
    if (expiryDate !== undefined)
      donation.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (pickupAddress !== undefined) donation.pickupAddress = pickupAddress;
    if (longitude !== undefined || latitude !== undefined) {
      donation.location = {
        type: "Point",
        coordinates: [
          longitude !== undefined
            ? Number(longitude)
            : donation.location.coordinates[0],
          latitude !== undefined
            ? Number(latitude)
            : donation.location.coordinates[1],
        ],
      };
    } else if (
      pickupAddress !== undefined &&
      !hasValidPoint(donation.location?.coordinates)
    ) {
      const coordinates = await geocodePickupAddress(pickupAddress);
      if (coordinates) {
        donation.location = { type: "Point", coordinates };
      }
    }

    let replacedImage;
    if (req.file) {
      uploadedImage = await storeUpload(req.file.buffer, {
        folder: "donations",
        mimetype: req.file.mimetype,
      });
      replacedImage = { path: donation.imageUrl };
      donation.imageUrl = uploadedImage.path;
    }

    await donation.save();
    uploadedImage = null;

    let cleanupWarning;
    if (replacedImage?.path) {
      try {
        await removeStoredUpload(replacedImage);
      } catch (cleanupError) {
        console.error("Could not remove the replaced donation image:", cleanupError.message);
        cleanupWarning = "The old photo could not be removed from storage.";
      }
    }

    return res.status(200).json({
      success: true,
      message: "Donation updated successfully.",
      ...(cleanupWarning ? { warning: cleanupWarning } : {}),
      donation,
    });
  } catch (error) {
    if (uploadedImage) {
      try {
        await removeStoredUpload(uploadedImage);
      } catch (cleanupError) {
        console.error("Could not clean up an unused replacement image:", cleanupError.message);
      }
    }
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   DONOR: Delete a donation (only when "available")
   DELETE /api/donations/:id
───────────────────────────────────────────────────────────────────────────── */
export const deleteDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }

    if (!donation.donor.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own donations.",
      });
    }

    if (donation.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "Only available donations can be deleted so donation history is preserved.",
      });
    }

    if (donation.imageUrl) {
      await removeStoredUpload({ path: donation.imageUrl });
    }

    await donation.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Donation deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   NGO / ADMIN: Browse donations with filters
   GET /api/donations
   Query: status, category, page, limit, latitude, longitude, radiusKm, q
───────────────────────────────────────────────────────────────────────────── */
export const getAllDonations = async (req, res, next) => {
  try {
    await expireFoodDonations();

    const {
      status = "available",
      category,
      page = 1,
      limit = 20,
      latitude,
      longitude,
      radiusKm,
      q,
      expiryWithinHours,
    } = req.query;

    const filter = {};
    const categories = ["food", "clothes", "books", "furniture", "electronics", "other"];
    const statuses = ["available", "claimed", "collected", "expired", "all"];
    if (!statuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid donation status filter." });
    }
    if (!categories.includes(category) && category !== undefined) {
      return res.status(400).json({ success: false, message: "Invalid donation category filter." });
    }
    const conditions = [];
    if (req.user.role === "ngo") {
      if (status === "all") {
        conditions.push({
          $or: [{ status: "available" }, { claimedBy: req.user._id }],
        });
      } else if (["claimed", "collected", "expired"].includes(status)) {
        conditions.push({ status, claimedBy: req.user._id });
      } else {
        conditions.push({ status });
      }
    } else if (status !== "all") {
      filter.status = status;
    }
    if (category) filter.category = category;
    if (q && String(q).trim()) {
      const term = String(q).trim();
      if (term.length > 100) {
        return res.status(400).json({ success: false, message: "Search text is too long." });
      }
      const safeTerm = escapeRegex(term);
      conditions.push({ $or: [
        { title: { $regex: safeTerm, $options: "i" } },
        { description: { $regex: safeTerm, $options: "i" } },
        { itemType: { $regex: safeTerm, $options: "i" } },
      ] });
    }
    if (conditions.length) filter.$and = conditions;
    if (expiryWithinHours !== undefined) {
      const hours = Number(expiryWithinHours);
      if (!Number.isFinite(hours) || hours < 1 || hours > 720) {
        return res.status(400).json({
          success: false,
          message: "Expiry filter must be between 1 and 720 hours.",
        });
      }
      filter.category = "food";
      filter.expiryDate = {
        $gte: new Date(),
        $lte: new Date(Date.now() + hours * 60 * 60 * 1000),
      };
    }

    const originLng = longitude != null ? Number(longitude) : NaN;
    const originLat = latitude != null ? Number(latitude) : NaN;
    const origin = hasValidPoint([originLng, originLat])
      ? [originLng, originLat]
      : null;
    const radius = radiusKm != null ? Number(radiusKm) : NaN;

    if (radiusKm != null && (!Number.isFinite(radius) || radius <= 0 || radius > 100)) {
      return res.status(400).json({
        success: false,
        message: "radiusKm must be between 1 and 100.",
      });
    }
    if (radiusKm != null && !origin) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required for nearby search.",
      });
    }
    if (origin && radiusKm != null) {
      filter.location = {
        $near: {
          $geometry: { type: "Point", coordinates: origin },
          $maxDistance: radius * 1000,
        },
      };
    }

    const pagination = parsePagination(page, limit);
    const query = Donation.find(filter)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate("donor", "name phone address")
      .populate("claimedBy", "name organizationName");

    // $near already sorts by distance; otherwise newest first
    if (!filter.location) {
      query.sort({ createdAt: -1 });
    }

    const countFilter = { ...filter };
    if (origin && radiusKm != null) {
      delete countFilter.location;
      countFilter.location = {
        $geoWithin: {
          $centerSphere: [[origin[0], origin[1]], radius / 6378.1],
        },
      };
    }

    const [donations, total] = await Promise.all([
      query,
      Donation.countDocuments(countFilter),
    ]);

    const mapped = donations.map((doc) => {
      const json = doc.toObject();
      const meters = origin ? haversineMeters(origin, json.location?.coordinates) : null;
      json.distanceMeters = meters;
      json.distanceText = formatDistance(meters);
      return json;
    });

    return res.status(200).json({
      success: true,
      count: mapped.length,
      total,
      page: pagination.page,
      pages: Math.ceil(total / pagination.limit),
      donations: mapped,
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   NGO: Claim an available donation
   POST /api/donations/:id/claim
───────────────────────────────────────────────────────────────────────────── */
export const claimDonation = async (req, res, next) => {
  try {
    await expireFoodDonations();

    const donation = await Donation.findOneAndUpdate(
      { _id: req.params.id, status: "available" },
      {
        $set: {
          status: "claimed",
          claimedBy: req.user._id,
          claimedAt: new Date(),
        },
      },
      { new: true }
    )
      .populate("donor", "name phone address email")
      .populate("claimedBy", "name organizationName phone_number");

    if (!donation) {
      return res.status(409).json({
        success: false,
        message: "This donation is no longer available. It may already be claimed or expired.",
      });
    }

    notifyUser(donation.donor._id, {
      type: "donation_claimed",
      title: "Your donation was claimed",
      message: `${donation.title} was claimed by an NGO.`,
      donationId: donation._id.toString(),
    });

    return res.status(200).json({
      success: true,
      message: "Donation claimed. Please arrange pickup with the donor.",
      donation,
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   NGO: Mark a claimed donation as collected
   PUT /api/donations/:id/collect
───────────────────────────────────────────────────────────────────────────── */
export const collectDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findOneAndUpdate(
      { _id: req.params.id, status: "claimed", claimedBy: req.user._id },
      { $set: { status: "collected", collectedAt: new Date() } },
      { new: true }
    ).populate("donor", "name phone address email");

    if (!donation) {
      const existing = await Donation.findById(req.params.id).select("status claimedBy");
      if (!existing) {
        return res.status(404).json({ success: false, message: "Donation not found." });
      }
      if (!existing.claimedBy?.equals(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: "Only the NGO that claimed this donation can mark it collected.",
        });
      }
      return res.status(409).json({
        success: false,
        message: "This donation is no longer in the claimed state.",
      });
    }

    const notification = {
      type: "donation_collected",
      title: "Donation pickup completed",
      message: `${donation.title} has been marked as collected.`,
      donationId: donation._id.toString(),
    };
    notifyUser(donation.donor._id, notification);
    notifyUser(req.user._id, notification);

    return res.status(200).json({
      success: true,
      message: "Pickup marked as collected. Thank you for redistributing this resource.",
      donation,
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────────────────────────────────────────
   NGO: My claimed / collected pickups
   GET /api/donations/claimed/mine
───────────────────────────────────────────────────────────────────────────── */
export const getMyClaims = async (req, res, next) => {
  try {
    await expireFoodDonations();

    const { status } = req.query;
    const filter = { claimedBy: req.user._id };

    if (status && ["claimed", "collected", "expired"].includes(status)) {
      filter.status = status;
    } else {
      filter.status = { $in: ["claimed", "collected", "expired"] };
    }

    const donations = await Donation.find(filter)
      .sort({ claimedAt: -1 })
      .populate("donor", "name phone address email");

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    next(error);
  }
};

export const getDonorStats = async (req, res, next) => {
  try {
    const donor = req.user._id;
    const [available, claimed, collected, expired, total] = await Promise.all([
      Donation.countDocuments({ donor, status: "available" }),
      Donation.countDocuments({ donor, status: "claimed" }),
      Donation.countDocuments({ donor, status: "collected" }),
      Donation.countDocuments({ donor, status: "expired" }),
      Donation.countDocuments({ donor }),
    ]);
    return res.status(200).json({
      success: true,
      stats: { total, available, claimed, collected, expired },
    });
  } catch (error) {
    next(error);
  }
};

export const getNgoStats = async (req, res, next) => {
  try {
    await expireFoodDonations();
    const claimedBy = req.user._id;
    const [availableNearby, claimed, collected, expired] = await Promise.all([
      Donation.countDocuments({ status: "available" }),
      Donation.countDocuments({ claimedBy, status: "claimed" }),
      Donation.countDocuments({ claimedBy, status: "collected" }),
      Donation.countDocuments({ claimedBy, status: "expired" }),
    ]);
    return res.status(200).json({
      success: true,
      stats: {
        availableNearby,
        claimed,
        collected,
        expired,
        successfulPickups: collected,
      },
    });
  } catch (error) {
    next(error);
  }
};
