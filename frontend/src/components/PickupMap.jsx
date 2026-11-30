import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "../utils/mapsLoader.js";

/**
 * Shows origin → destination driving directions when the Maps JS key is set.
 */
export default function PickupMap({ origin, destination, height = 320 }) {
  const mapRef = useRef(null);
  const [error, setError] = useState("");
  const originLat = origin?.lat;
  const originLng = origin?.lng;
  const destinationLat = destination?.lat;
  const destinationLng = destination?.lng;

  useEffect(() => {
    if (
      originLat === undefined ||
      originLng === undefined ||
      destinationLat === undefined ||
      destinationLng === undefined
    ) {
      return undefined;
    }
    let cancelled = false;
    const originPoint = { lat: originLat, lng: originLng };
    const destinationPoint = { lat: destinationLat, lng: destinationLng };

    const draw = async () => {
      try {
        const maps = await loadGoogleMaps();
        if (cancelled || !mapRef.current) return;

        const map = new maps.Map(mapRef.current, {
          zoom: 12,
          center: destinationPoint,
          mapTypeControl: false,
          streetViewControl: false,
        });

        const directions = new maps.DirectionsService();
        const renderer = new maps.DirectionsRenderer({ map, suppressMarkers: false });

        directions.route(
          {
            origin: originPoint,
            destination: destinationPoint,
            travelMode: maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (cancelled) return;
            if (status === "OK") {
              renderer.setDirections(result);
            } else {
              new maps.Marker({ map, position: originPoint, title: "You" });
              new maps.Marker({ map, position: destinationPoint, title: "Pickup" });
              map.fitBounds(new maps.LatLngBounds(originPoint, destinationPoint));
            }
          }
        );
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    };

    draw();
    return () => {
      cancelled = true;
    };
  }, [originLat, originLng, destinationLat, destinationLng]);

  if (error) {
    return (
      <div className="alert alert-warning mb-0">
        {error} You can still use the Google Maps navigation link.
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className="rounded border"
      style={{ width: "100%", height: `${height}px` }}
    />
  );
}
