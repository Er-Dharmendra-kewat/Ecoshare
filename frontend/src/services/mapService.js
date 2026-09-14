export const mapService = {
  getRoute: async (origin, destination) => {
    await new Promise((res) => setTimeout(res, 150));
    return {
      origin: origin || '142 Market St, San Francisco, CA',
      destination: destination || '890 Mission St, San Francisco, CA',
      distanceKm: 2.1,
      estimatedMinutes: 8,
      waypoints: [
        'Head south-west on Market St toward 2nd St',
        'Turn left onto 3rd St',
        'Turn right onto Mission St',
        'Arrive at destination on the right',
      ],
      co2SavedKg: 1.4,
    };
  },

  geocodeAddress: async (address) => {
    return {
      lat: 37.788,
      lng: -122.401,
      formattedAddress: address || 'San Francisco, CA',
    };
  },
};

export default mapService;
