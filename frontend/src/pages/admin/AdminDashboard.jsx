import { useEffect, useState } from "react";
import { Link } from "../../context/RouterContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import adminService from "../../services/adminService.js";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getStats()
      .then((res) => setStats(res.stats))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="container py-5">
      <div className="d-flex align-items-center mb-4 gap-2">
        <span className="fs-2">🛡️</span>
        <div>
          <h1 className="h3 fw-bold mb-0">Admin dashboard</h1>
          <p className="text-muted mb-0">Logged in as {user?.email}</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          {[
            { label: "Active donations", value: stats.activeDonations },
            { label: "Successful pickups", value: stats.successfulPickups },
            { label: "Meals provided (est.)", value: stats.mealsProvided },
            { label: "Pending NGOs", value: stats.pendingNgos },
            { label: "Donors", value: stats.donors },
            { label: "NGOs", value: stats.ngos },
          ].map((card) => (
            <div className="col-6 col-md-4 col-lg-2" key={card.label}>
              <div className="card border-0 shadow-sm text-center h-100">
                <div className="card-body px-2">
                  <div className="fs-4 fw-bold text-success">{card.value}</div>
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
              <h5 className="fw-bold">Verify NGOs</h5>
              <Link to="/admin/ngos" className="btn btn-primary btn-sm">
                Open queue
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center py-4">
              <h5 className="fw-bold">Manage users</h5>
              <Link to="/admin/users" className="btn btn-outline-primary btn-sm">
                Users
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center py-4">
              <h5 className="fw-bold">All donations</h5>
              <Link to="/admin/donations" className="btn btn-outline-secondary btn-sm">
                View donations
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
