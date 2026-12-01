import { useEffect, useState } from "react";
import { Link, useParams } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";
import PickupMap from "../../components/PickupMap.jsx";
import { getAssetUrl } from "../../services/api.js";

const STATUS_BADGE = {
  available: "success",
  claimed: "primary",
  collected: "secondary",
  expired: "danger",
};

export default function NGODonationDetails() {
  const { id } = useParams();
  const [donation, setDonation] = useState(null);
  const [travel, setTravel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState("");
  const [travelError, setTravelError] = useState("");
  const [origin, setOrigin] = useState(null);
  const [locating, setLocating] = useState(false);

  const load = async (coords) => {
    setLoading(true);
    setError("");
    try {
      const res = await donationService.getDonationById(id);
      setDonation(res.donation);
      const dest = res.donation.location?.coordinates;
      const params = {};
      if (coords) {
        params.latitude = coords.lat;
        params.longitude = coords.lng;
      }
      try {
        const travelRes = await donationService.getTravelInfo(id, params);
        setTravel(travelRes.travel);
        setTravelError("");
        if (
          travelRes.travel?.origin &&
          dest &&
          (dest[0] !== 0 || dest[1] !== 0)
        ) {
          setOrigin({
            lat: travelRes.travel.origin.latitude,
            lng: travelRes.travel.origin.longitude,
          });
        }
      } catch (travelRequestError) {
        setTravel(null);
        setTravelError(travelRequestError.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => load({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => load(null)
      );
    } else {
      load(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setTravelError("Location access is not supported by this browser.");
      return;
    }
    setLocating(true);
    setTravelError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        load({ lat: pos.coords.latitude, lng: pos.coords.longitude }).finally(() =>
          setLocating(false)
        );
      },
      () => {
        setTravelError("Could not read your location. Allow location access and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleClaim = async () => {
    if (!window.confirm("Claim this donation? Other NGOs will no longer see it as available.")) return;
    setActing(true);
    try {
      const res = await donationService.claimDonation(id);
      setDonation(res.donation);
    } catch (err) {
      setError(err.message);
    } finally {
      setActing(false);
    }
  };

  const handleCollect = async () => {
    setActing(true);
    try {
      const res = await donationService.collectDonation(id);
      setDonation(res.donation);
    } catch (err) {
      setError(err.message);
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" />
      </div>
    );
  }

  if (error && !donation) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/ngo/available">Back</Link>
      </div>
    );
  }

  const destCoords = donation.location?.coordinates;
  const dest =
    destCoords && (destCoords[0] !== 0 || destCoords[1] !== 0)
      ? { lat: destCoords[1], lng: destCoords[0] }
      : null;

  return (
    <div className="container py-5">
      <Link to="/ngo/available" className="text-success fw-semibold text-decoration-none">
        ← Browse donations
      </Link>

      {error && <div className="alert alert-danger mt-3">{error}</div>}
      {travelError && <div className="alert alert-warning mt-3">{travelError}</div>}

      <div className="card border-0 shadow-sm mt-3 overflow-hidden">
        <div className="row g-0">
          <div className="col-md-5 bg-light">
            {donation.imageUrl ? (
              <img
                src={getAssetUrl(donation.imageUrl)}
                alt={donation.title}
                className="w-100 h-100"
                style={{ objectFit: "cover", maxHeight: "420px" }}
              />
            ) : (
              <div className="p-5 text-center text-muted">📦 No photo</div>
            )}
          </div>
          <div className="col-md-7 p-4">
            <div className="d-flex gap-2 mb-2">
              <span className="badge bg-light text-dark border text-capitalize">{donation.category}</span>
              <span className={`badge bg-${STATUS_BADGE[donation.status]} text-capitalize`}>
                {donation.status}
              </span>
            </div>
            <h1 className="h3 fw-bold">{donation.title}</h1>
            <p className="text-muted">{donation.description}</p>
            <ul className="list-unstyled">
              {donation.quantity && <li><strong>Quantity:</strong> {donation.quantity}</li>}
              {donation.itemType && <li><strong>Item type:</strong> {donation.itemType}</li>}
              {donation.expiryDate && (
                <li><strong>Expiry:</strong> {new Date(donation.expiryDate).toLocaleDateString()}</li>
              )}
              <li><strong>Pickup:</strong> {donation.pickupAddress}</li>
              {donation.donor && (
                <li>
                  <strong>Donor:</strong> {donation.donor.name}
                  {donation.donor.phone ? ` · ${donation.donor.phone}` : ""}
                </li>
              )}
            </ul>

            {travel && (
              <div className="alert alert-success py-2">
                <strong>{travel.distanceText}</strong> · {travel.durationText}
                {travel.provider === "estimate" && (
                  <span className="small d-block">
                    {[
                      "PERMISSION_DENIED",
                      "UNAUTHENTICATED",
                      "REQUEST_DENIED",
                      "API_KEY_INVALID",
                    ].includes(travel.googleFailureStatus)
                      ? "Google denied the server key. Check that Routes API and billing are enabled, and that this key is not restricted to browser referrers."
                      : ["RESOURCE_EXHAUSTED", "OVER_QUERY_LIMIT"].includes(
                            travel.googleFailureStatus
                          )
                        ? "Google Maps quota or rate limit was reached. Check the project's quota and billing."
                        : travel.googleFailureStatus === "KEY_NOT_CONFIGURED"
                          ? "Google Maps server key is not loaded. Set GOOGLE_MAPS_SERVER_KEY in backend/.env and restart the backend."
                          : travel.googleFailureStatus === "NETWORK_ERROR"
                            ? "The backend could not reach Google Maps. Check the backend network and logs."
                            : `Straight-line estimate; Google Routes API did not return a route (${travel.googleFailureStatus || "unknown status"}). Check the backend log and Maps configuration.`}
                  </span>
                )}
              </div>
            )}
            {!origin && (
              <button
                type="button"
                className="btn btn-outline-success btn-sm mb-3"
                onClick={handleUseLocation}
                disabled={locating}
              >
                {locating ? "Locating..." : "Use my location for route"}
              </button>
            )}

            <div className="d-flex gap-2 flex-wrap">
              {donation.status === "available" && (
                <button className="btn btn-primary" onClick={handleClaim} disabled={acting}>
                  {acting ? "Claiming..." : "Claim donation"}
                </button>
              )}
              {donation.status === "claimed" && (
                <button className="btn btn-success" onClick={handleCollect} disabled={acting}>
                  {acting ? "Saving..." : "Mark collected"}
                </button>
              )}
              {travel?.googleMapsUrl && (
                <a
                  className="btn btn-outline-success"
                  href={travel.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {origin && dest && (
        <div className="card border-0 shadow-sm mt-4">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-3">Pickup route</h2>
            <PickupMap origin={origin} destination={dest} />
          </div>
        </div>
      )}
    </div>
  );
}
