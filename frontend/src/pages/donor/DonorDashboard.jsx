import { useEffect, useState } from "react";
import { Link } from "../../context/RouterContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import donationService from "../../services/donationService.js";

export default function DonorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    donationService
      .getDonorStats()
      .then((res) => setStats(res.stats))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="container py-5">
      <div className="d-flex align-items-center mb-4 gap-2">
        <span className="fs-2">🌿</span>
        <div>
          <h1 className="h3 fw-bold mb-0">
            Welcome, {user?.name?.split(" ")[0] || "Donor"}!
          </h1>
          <p className="text-muted mb-0">Your generosity makes a difference every day.</p>
        </div>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          {[
            { label: "Total listings", value: stats.total, color: "success" },
            { label: "Available", value: stats.available, color: "primary" },
            { label: "Claimed", value: stats.claimed, color: "info" },
            { label: "Collected", value: stats.collected, color: "secondary" },
          ].map((card) => (
            <div className="col-6 col-md-3" key={card.label}>
              <div className="card border-0 shadow-sm text-center">
                <div className="card-body">
                  <div className={`fs-3 fw-bold text-${card.color}`}>{card.value}</div>
                  <div className="small text-muted">{card.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center py-4">
              <div className="display-6 mb-2">📦</div>
              <h5 className="fw-bold">Create Donation</h5>
              <p className="text-muted small">Upload a photo and AI fills in the details.</p>
              <Link to="/donor/create" className="btn btn-success btn-sm">
                Donate Now
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center py-4">
              <div className="display-6 mb-2">📋</div>
              <h5 className="fw-bold">My Donations</h5>
              <p className="text-muted small">Track all your donations and their status.</p>
              <Link to="/donor/my-donations" className="btn btn-outline-success btn-sm">
                View Donations
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center py-4">
              <div className="display-6 mb-2">👤</div>
              <h5 className="fw-bold">Account</h5>
              <p className="small mb-1">
                <strong>Email:</strong> {user?.email}
              </p>
              <p className="small text-muted mb-0 text-capitalize">
                {user?.donorType || "individual"} donor
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
