/**
 * Load the Google Maps JavaScript API once, using the browser key from frontend/.env.
 */
let mapsPromise = null;

export function loadGoogleMaps() {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!key || key === "YOUR_RESTRICTED_GOOGLE_MAPS_KEY") {
    return Promise.reject(new Error("Google Maps browser key is not set in frontend/.env (VITE_GOOGLE_MAPS_API_KEY)."));
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps loaded but window.google.maps is missing."));
    };
    script.onerror = () => {
      mapsPromise = null;
      reject(new Error("Could not load the Google Maps script. Check the API key and billing."));
    };
    document.head.appendChild(script);
  });

  return mapsPromise;
}
