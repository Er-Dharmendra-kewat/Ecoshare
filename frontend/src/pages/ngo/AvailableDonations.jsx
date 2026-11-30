import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import donationService from "../../services/donationService.js";
import DonationCard from "../../components/DonationCard.jsx";
import DonationMap from "../../components/DonationMap.jsx";

export default function AvailableDonations() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("available");
  const [expiryWithinHours, setExpiryWithinHours] = useState("");
  const [q, setQ] = useState("");
  const [radiusKm, setRadiusKm] = useState("");
  const [coords, setCoords] = useState(null);
  const [view, setView] = useState("list");

  const approved = user?.verificationStatus === "approved";

  const fetchDonations = useCallback(async () => {
    if (!approved) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const params = { status, limit: 40 };
      if (category) params.category = category;
      if (q.trim()) params.q = q.trim();
      if (expiryWithinHours) params.expiryWithinHours = expiryWithinHours;
      if (coords && radiusKm) {
        params.latitude = coords.lat;
        params.longitude = coords.lng;
        params.radiusKm = radiusKm;
      }
      const res = await donationService.browseDonations(params);
      setDonations(res.donations || []);
    } catch (err) {
      setError(err.message || "Could not load donations.");
    } finally {
      setLoading(false);
    }
  }, [approved, category, status, q, radiusKm, coords, expiryWithinHours]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("Could not read your location. Nearby search needs location permission.")
    );
  };

  if (!approved) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          Your NGO must be approved by an admin before you can browse or claim donations.
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 fw-bold mb-1">Available donations</h1>
      <p className="text-muted mb-4">
        Filter by category, status, expiry, or distance from you.
      </p>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body row g-3 align-items-end">
          <div className="col-md-3">
            <label className="form-label small" htmlFor="browse-q">Search</label>
            <input
              id="browse-q"
              className="form-control"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="meals, jackets..."
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small" htmlFor="browse-cat">Category</label>
            <select
              id="browse-cat"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All</option>
              <option value="food">Food</option>
              <option value="clothes">Clothes</option>
              <option value="books">Books</option>
              <option value="furniture">Furniture</option>
              <option value="electronics">Electronics</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small" htmlFor="browse-status">Status</label>
            <select
              id="browse-status"
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">Available and my claims</option>
              <option value="available">Available</option>
              <option value="claimed">Claimed</option>
              <option value="collected">Collected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small" htmlFor="browse-expiry">
              Food expiry
            </label>
            <select
              id="browse-expiry"
              className="form-select"
              value={expiryWithinHours}
              onChange={(e) => setExpiryWithinHours(e.target.value)}
            >
              <option value="">Any date</option>
              <option value="24">Within 24 hours</option>
              <option value="72">Within 3 days</option>
              <option value="168">Within 7 days</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small" htmlFor="browse-radius">Radius (km)</label>
            <input
              id="browse-radius"
              type="number"
              min="1"
              className="form-control"
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
              placeholder="e.g. 10"
            />
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button type="button" className="btn btn-outline-success" onClick={useMyLocation}>
              Use my location
            </button>
            <button type="button" className="btn btn-success" onClick={fetchDonations}>
              Search
            </button>
          </div>
          {coords && (
            <div className="col-12 small text-muted">
              Searching from {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      {!loading && donations.length === 0 && (
        <div className="text-center text-muted py-5">No donations match these filters.</div>
      )}
      {donations.length > 0 && (
        <div>
          <div className="d-flex justify-content-end gap-2 mb-3">
            <button
              type="button"
              className={`btn btn-sm ${view === "list" ? "btn-success" : "btn-outline-success"}`}
              onClick={() => setView("list")}
            >
              List
            </button>
            <button
              type="button"
              className={`btn btn-sm ${view === "map" ? "btn-success" : "btn-outline-success"}`}
              onClick={() => setView("map")}
            >
              Map
            </button>
          </div>
          {view === "map" ? (
            <DonationMap
              donations={donations}
              origin={coords ? { lat: coords.lat, lng: coords.lng } : null}
            />
          ) : (
            <div className="row g-4">
              {donations.map((d) => (
                <div className="col-md-6 col-lg-4" key={d._id}>
                  <DonationCard donation={d} to={`/ngo/donations/${d._id}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
