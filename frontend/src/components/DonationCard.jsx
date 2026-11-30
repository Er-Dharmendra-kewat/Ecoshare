import { Link } from "../context/RouterContext.jsx";
import { getAssetUrl } from "../services/api.js";

const STATUS_BADGE = {
  available: "success",
  claimed: "primary",
  collected: "secondary",
  expired: "danger",
};

export default function DonationCard({ donation, to, footer }) {
  if (!donation) return null;

  return (
    <div className="card border-0 shadow-sm h-100">
      {donation.imageUrl ? (
        <img
          src={getAssetUrl(donation.imageUrl)}
          alt={donation.title}
          className="card-img-top"
          style={{ height: "190px", objectFit: "cover" }}
        />
      ) : (
        <div
          className="bg-light d-flex align-items-center justify-content-center text-muted"
          style={{ height: "190px" }}
        >
          <span className="fs-1">📦</span>
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span className="badge bg-light text-dark border text-capitalize">
            {donation.category}
          </span>
          <span className={`badge bg-${STATUS_BADGE[donation.status] || "secondary"} text-capitalize`}>
            {donation.status}
          </span>
        </div>
        <h5 className="card-title fw-bold mb-1">{donation.title}</h5>
        {donation.quantity && (
          <p className="small text-muted mb-1">
            <strong>Qty:</strong> {donation.quantity}
          </p>
        )}
        <p className="small text-muted mb-1">
          <strong>Pickup:</strong> {donation.pickupAddress}
        </p>
        {donation.distanceText && (
          <p className="small text-success mb-1">📍 {donation.distanceText} away</p>
        )}
        {donation.expiryDate && (
          <p className="small text-muted mb-2">
            Expires {new Date(donation.expiryDate).toLocaleDateString()}
          </p>
        )}
        <div className="mt-auto d-flex gap-2">
          {to && (
            <Link to={to} className="btn btn-outline-success btn-sm flex-grow-1">
              Details
            </Link>
          )}
          {footer}
        </div>
      </div>
    </div>
  );
}
