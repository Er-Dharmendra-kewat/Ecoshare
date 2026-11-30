/**
 * Distance between two [longitude, latitude] points in metres (Haversine).
 * Used when Google Maps is not configured, and to attach distance to search results.
 */
export const haversineMeters = (fromCoords, toCoords) => {
  if (!fromCoords || !toCoords) return null;
  const [lng1, lat1] = fromCoords;
  const [lng2, lat2] = toCoords;
  if (![lng1, lat1, lng2, lat2].every((n) => Number.isFinite(n))) return null;
  if ((lng1 === 0 && lat1 === 0) || (lng2 === 0 && lat2 === 0)) return null;

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

export const formatDistance = (meters) => {
  if (meters == null) return null;
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
};

/** Rough travel-time estimate if Google Distance Matrix is unavailable (30 km/h city speed). */
export const estimateDurationSeconds = (meters) => {
  if (meters == null) return null;
  const hours = meters / 1000 / 30;
  return Math.max(60, Math.round(hours * 3600));
};

export const formatDuration = (seconds) => {
  if (seconds == null) return null;
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export const hasValidPoint = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [lng, lat] = coords;
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
  if (lng === 0 && lat === 0) return false;
  return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
};
