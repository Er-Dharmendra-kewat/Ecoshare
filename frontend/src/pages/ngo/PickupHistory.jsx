import { useEffect, useState } from "react";
import { Link } from "../../context/RouterContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import donationService from "../../services/donationService.js";
import DonationCard from "../../components/DonationCard.jsx";

export default function PickupHistory() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const approved = user?.verificationStatus === "approved";

  useEffect(() => {
    if (!approved) {
      setLoading(false);
      return;
    }
    const run = async () => {
      setLoading(true);
      try {
        const params = status ? { status } : {};
        const res = await donationService.getMyClaims(params);
        setDonations(res.donations || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [status, approved]);

  if (!approved) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">Pickup history is available after admin approval.</div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Pickup history</h1>
          <p className="text-muted mb-0">Donations you claimed or collected.</p>
        </div>
        <select
          className="form-select w-auto"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All pickups</option>
          <option value="claimed">Claimed</option>
          <option value="collected">Collected</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      {!loading && donations.length === 0 && (
        <p className="text-muted">No pickups yet. Browse available donations to claim one.</p>
      )}
      <div className="row g-4">
        {donations.map((d) => (
          <div className="col-md-6 col-lg-4" key={d._id}>
            <DonationCard
              donation={d}
              to={`/ngo/pickup/${d._id}`}
              footer={
                <Link to={`/ngo/donations/${d._id}`} className="btn btn-outline-primary btn-sm">
                  Map
                </Link>
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
