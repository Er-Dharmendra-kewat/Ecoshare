import Donation from "../models/Donation.js";
import {
  haversineMeters,
  formatDistance,
  estimateDurationSeconds,
  formatDuration,
  hasValidPoint,
} from "../utils/geo.js";

export const geocodeAddress = async (req, res, next) => {
  try {
    const key = process.env.GOOGLE_MAPS_SERVER_KEY;
    if (!key) {
      return res.status(503).json({
        success: false,
        message: "Address lookup is not configured. Add GOOGLE_MAPS_SERVER_KEY to backend/.env.",
      });
    }

    const url =
      "https://maps.googleapis.com/maps/api/geocode/json" +
      `?address=${encodeURIComponent(req.body.address)}` +
      `&key=${encodeURIComponent(key)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const data = await response.json();

    if (!response.ok || data.status === "OVER_QUERY_LIMIT" || data.status === "REQUEST_DENIED") {
      return res.status(502).json({
        success: false,
        message: "Google Geocoding could not process this request. Check the Maps key and billing.",
      });
    }
    if (data.status !== "OK" || !data.results?.[0]) {
      return res.status(404).json({
        success: false,
        message: "No map coordinates were found for that pickup address.",
      });
    }

    const { lat, lng } = data.results[0].geometry.location;
    return res.status(200).json({
      success: true,
      location: { type: "Point", coordinates: [lng, lat] },
      formattedAddress: data.results[0].formatted_address,
    });
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 502;
      error.message = "Google Geocoding failed. Check the Maps key and try again.";
    }
    next(error);
  }
};

const googleTravel = async (origin, destination) => {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) return null;

  const origins = `${origin[1]},${origin[0]}`;
  const destinations = `${destination[1]},${destination[0]}`;
  const url =
    "https://maps.googleapis.com/maps/api/distancematrix/json" +
    `?origins=${encodeURIComponent(origins)}` +
    `&destinations=${encodeURIComponent(destinations)}` +
    "&mode=driving&key=" +
    encodeURIComponent(key);

  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  const data = await response.json();
  const element = data?.rows?.[0]?.elements?.[0];
  if (!element || element.status !== "OK") return null;

  return {
    provider: "google",
    distanceMeters: element.distance.value,
    distanceText: element.distance.text,
    durationSeconds: element.duration.value,
    durationText: element.duration.text,
  };
};

/**
 * GET /api/donations/:id/travel
 * Query: latitude, longitude (NGO's current position — recommended)
 */
export const getTravelInfo = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }
    if (
      req.user.role === "ngo" &&
      donation.status !== "available" &&
      !donation.claimedBy?.equals(req.user._id)
    ) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }

    const dest = donation.location?.coordinates;
    if (!hasValidPoint(dest)) {
      return res.status(400).json({
        success: false,
        message:
          "This donation has no map coordinates. Use the pickup address and open Google Maps manually.",
        pickupAddress: donation.pickupAddress,
      });
    }

    const queryLng = req.query.longitude != null ? Number(req.query.longitude) : NaN;
    const queryLat = req.query.latitude != null ? Number(req.query.latitude) : NaN;
    const origin = hasValidPoint([queryLng, queryLat])
      ? [queryLng, queryLat]
      : req.user.location?.coordinates;

    if (!hasValidPoint(origin)) {
      return res.status(400).json({
        success: false,
        message:
          "We need your location to calculate distance. Allow location access or save coordinates on your NGO profile.",
        destination: { longitude: dest[0], latitude: dest[1] },
        pickupAddress: donation.pickupAddress,
      });
    }

    let travel = null;
    try {
      travel = await googleTravel(origin, dest);
    } catch (err) {
      console.warn("Google Distance Matrix failed:", err.message);
    }

    if (!travel) {
      const meters = haversineMeters(origin, dest);
      const seconds = estimateDurationSeconds(meters);
      travel = {
        provider: "estimate",
        distanceMeters: meters,
        distanceText: formatDistance(meters),
        durationSeconds: seconds,
        durationText: formatDuration(seconds) + " (estimate)",
      };
    }

    const destLat = dest[1];
    const destLng = dest[0];
    const originLat = origin[1];
    const originLng = origin[0];

    return res.status(200).json({
      success: true,
      travel: {
        ...travel,
        origin: { latitude: originLat, longitude: originLng },
        destination: { latitude: destLat, longitude: destLng },
        pickupAddress: donation.pickupAddress,
        googleMapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`,
      },
    });
  } catch (error) {
    next(error);
  }
};
