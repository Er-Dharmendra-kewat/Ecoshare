import { useEffect, useRef, useState } from "react";
import { Link } from "../context/RouterContext.jsx";
import { loadGoogleMaps } from "../utils/mapsLoader.js";

const hasCoordinates = (location) => {
  const coordinates = location?.coordinates;
  return (
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1]) &&
    (coordinates[0] !== 0 || coordinates[1] !== 0)
  );
};

export default function DonationMap({ donations, origin }) {
  const mapElement = useRef(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let markers = [];

    const showDonations = async () => {
      try {
        const maps = await loadGoogleMaps();
        if (!active || !mapElement.current) return;

        const mappedDonations = donations.filter((donation) =>
          hasCoordinates(donation.location)
        );
        if (mappedDonations.length === 0) {
          setError("No matching donations have map coordinates yet.");
          return;
        }

        const firstPoint = mappedDonations[0].location.coordinates;
        const center = origin || { lat: firstPoint[1], lng: firstPoint[0] };
        const map = new maps.Map(mapElement.current, {
          center,
          zoom: 11,
          mapTypeControl: false,
          streetViewControl: false,
        });

        const bounds = new maps.LatLngBounds();
        if (origin) bounds.extend(origin);
        markers = mappedDonations.map((donation) => {
          const [lng, lat] = donation.location.coordinates;
          const position = { lat, lng };
          bounds.extend(position);
          const marker = new maps.Marker({
            map,
            position,
            title: donation.title,
          });
          marker.addListener("click", () => setSelectedDonation(donation));
          return marker;
        });

        if (origin || mappedDonations.length > 1) map.fitBounds(bounds);
        setError("");
      } catch (loadError) {
        if (active) setError(loadError.message);
      }
    };

    showDonations();
    return () => {
      active = false;
      markers.forEach((marker) => marker.setMap(null));
    };
  }, [donations, origin]);

  return (
    <div>
      {error && <div className="alert alert-warning">{error}</div>}
      <div
        ref={mapElement}
        className="rounded border"
        style={{ width: "100%", height: "min(65vh, 560px)" }}
        aria-label="Map of donation pickup locations"
      />
      {selectedDonation && (
        <div className="alert alert-light border mt-3 mb-0">
          <strong>{selectedDonation.title}</strong>
          <span className="text-muted ms-2 text-capitalize">
            {selectedDonation.category}
          </span>
          <Link
            className="btn btn-success btn-sm ms-3"
            to={`/ngo/donations/${selectedDonation._id}`}
          >
            View pickup
          </Link>
        </div>
      )}
    </div>
  );
}
