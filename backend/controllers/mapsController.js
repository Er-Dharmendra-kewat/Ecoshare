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
  if (!key) return { travel: null, failureStatus: "KEY_NOT_CONFIGURED" };

  const response = await fetch(
    "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix",
    {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "originIndex,destinationIndex,duration,distanceMeters,status,condition",
      },
      body: JSON.stringify({
        origins: [
          {
            waypoint: {
              location: {
                latLng: { latitude: origin[1], longitude: origin[0] },
              },
            },
          },
        ],
        destinations: [
          {
            waypoint: {
              location: {
                latLng: {
                  latitude: destination[1],
                  longitude: destination[0],
                },
              },
            },
          },
        ],
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
        departureTime: new Date().toISOString(),
        trafficModel: "BEST_GUESS",
      }),
    }
  );
  const data = await response.json().catch(() => ({}));
  const element = Array.isArray(data)
    ? data.find((item) => item.originIndex === 0 && item.destinationIndex === 0)
    : null;
  const routeStatusCode = element?.status?.code;
  if (
    !response.ok ||
    !element ||
    element.condition !== "ROUTE_EXISTS" ||
    (routeStatusCode != null && routeStatusCode !== 0)
  ) {
    const failureStatus =
      data?.error?.status ||
      (response.status === 403
        ? "PERMISSION_DENIED"
        : response.status === 401
          ? "UNAUTHENTICATED"
          : routeStatusCode != null && routeStatusCode !== 0
            ? `ROUTE_ERROR_${routeStatusCode}`
            : element?.condition || `HTTP_${response.status}`);
    console.warn("Google Routes API did not return a route:", {
      httpStatus: response.status,
      status: data?.error?.status || "UNKNOWN",
      elementStatus: element?.condition || "UNKNOWN",
    });
    return { travel: null, failureStatus };
  }

  const durationSeconds = Number.parseFloat(element.duration);
  if (!Number.isFinite(durationSeconds) || !Number.isFinite(element.distanceMeters)) {
    console.warn("Google Routes API returned invalid distance or duration values.");
    return { travel: null, failureStatus: "INVALID_RESPONSE" };
  }

  return {
    travel: {
      provider: "google",
      distanceMeters: element.distanceMeters,
      distanceText: formatDistance(element.distanceMeters),
      durationSeconds,
      durationText: formatDuration(durationSeconds),
    },
    failureStatus: null,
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
    let googleFailureStatus = null;
    try {
      const result = await googleTravel(origin, dest);
      travel = result.travel;
      googleFailureStatus = result.failureStatus;
    } catch (err) {
      console.warn("Google Routes API failed:", err.message);
      googleFailureStatus = "NETWORK_ERROR";
    }

    if (!travel) {
      const meters = haversineMeters(origin, dest);
      const seconds = estimateDurationSeconds(meters);
      travel = {
        provider: "estimate",
        googleFailureStatus,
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
