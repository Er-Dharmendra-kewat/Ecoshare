import { useEffect, useState } from "react";
import { Link } from "../../context/RouterContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import donationService from "../../services/donationService.js";

const STATUS_CONFIG = {
  pending: {
    badge: "warning",
    icon: "⏳",
    title: "Account pending approval",
    body: "An admin must approve your NGO before you can search or claim donations.",
  },
  rejected: {
    badge: "danger",
    icon: "❌",
    title: "Application rejected",
    body: "Contact an administrator if you believe this was a mistake.",
  },
  approved: null,
};

export default function NGODashboard() {
  const { user } = useAuth();
  const statusCfg = STATUS_CONFIG[user?.verificationStatus];
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    if (user?.verificationStatus !== "approved") return;
    let active = true;
    donationService
      .getNgoStats()
      .then((res) => {
        if (active) setStats(res.stats);
      })
      .catch((error) => {
        if (active) setStatsError(error.message);
      });
    return () => {
      active = false;
    };
  }, [user?.verificationStatus]);

  return (
    <div className="container py-5">
      <div className="d-flex align-items-center mb-4 gap-2">
        <span className="fs-2">🤝</span>
        <div>
          <h1 className="h3 fw-bold mb-0">
            Welcome, {user?.organizationName || user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-muted mb-0">Find and claim donations near you.</p>
        </div>
      </div>

      {statusCfg && (
        <div className={`alert alert-${statusCfg.badge} d-flex align-items-start gap-2 mb-4`}>
          <span className="fs-5">{statusCfg.icon}</span>
          <div>
            <strong>{statusCfg.title}</strong>
            <p className="mb-0 small mt-1">{statusCfg.body}</p>
            {user?.verificationStatus === "rejected" && user?.rejectionReason && (
              <p className="mb-0 small mt-2">
                <strong>Reason:</strong> {user.rejectionReason}
              </p>
            )}
          </div>
        </div>
      )}
      {statsError && <div className="alert alert-warning">{statsError}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          {[
            { label: "Open listings", value: stats.availableNearby },
            { label: "Your claims", value: stats.claimed },
            { label: "Successful pickups", value: stats.successfulPickups },
          ].map((c) => (
            <div className="col-md-4" key={c.label}>
              <div className="card border-0 shadow-sm text-center">
                <div className="card-body">
                  <div className="fs-3 fw-bold text-success">{c.value}</div>
                  <div className="small text-muted">{c.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {user?.verificationStatus === "approved" && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center py-4">
                <div className="display-6 mb-2">🔍</div>
                <h5 className="fw-bold">Browse donations</h5>
                <Link to="/ngo/available" className="btn btn-primary btn-sm">
                  Browse now
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center py-4">
                <div className="display-6 mb-2">🤖</div>
                <h5 className="fw-bold">AI chat</h5>
                <Link to="/ngo/ai-chat" className="btn btn-outline-primary btn-sm">
                  Open chat
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center py-4">
                <div className="display-6 mb-2">🗺️</div>
                <h5 className="fw-bold">Pickup history</h5>
                <Link to="/ngo/pickups" className="btn btn-outline-secondary btn-sm">
                  View history
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
