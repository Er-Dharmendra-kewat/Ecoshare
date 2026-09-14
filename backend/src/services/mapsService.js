export const calculateOptimalRoute = async (origin, destination) => {
  // Map / route calculation service placeholder (e.g. Google Maps API / Mapbox)
  return {
    origin,
    destination,
    distanceKm: 4.8,
    durationMinutes: 14,
    routePolyline: '',
  };
};

export default {
  calculateOptimalRoute,
};
