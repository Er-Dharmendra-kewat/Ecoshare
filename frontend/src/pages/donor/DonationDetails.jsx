import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";
import { getAssetUrl } from "../../services/api.js";

const STATUS_BADGE = {
  available: "success",
  claimed: "primary",
  collected: "secondary",
  expired: "danger",
};

export default function DonorDonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadDonation = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await donationService.getDonationById(id);
        setDonation(res.donation);
      } catch (err) {
        setError(err.message || "Could not load donation.");
      } finally {
        setLoading(false);
      }
    };

    loadDonation();
  }, [id]);

  const handleDelete = async () => {
    if (!donation) return;
    if (!window.confirm(`Delete "${donation.title}"? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      await donationService.deleteDonation(donation._id);
      navigate("/donor/my-donations");
    } catch (err) {
      setError(err.message || "Failed to delete donation.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !donation) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || "Donation not found."}</div>
        <Link to="/donor/my-donations" className="btn btn-outline-secondary btn-sm">
          Back to My Donations
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-3">
        <Link to="/donor/my-donations" className="text-decoration-none text-success fw-semibold">
          &larr; Back to My Donations
        </Link>
      </div>

      <div className="card border-0 shadow-sm overflow-hidden">
        <div className="row g-0">
          <div className="col-md-5 bg-light d-flex align-items-center justify-content-center">
            {donation.imageUrl ? (
              <img
                src={getAssetUrl(donation.imageUrl)}
                alt={donation.title}
                className="img-fluid w-100 h-100"
                style={{ maxHeight: "420px", objectFit: "cover" }}
              />
            ) : (
              <div className="py-5 text-muted text-center">
                <div className="display-3">📦</div>
                <p className="small mb-0">No image uploaded</p>
              </div>
            )}
          </div>

          <div className="col-md-7">
            <div className="card-body p-4">
              <div className="d-flex gap-2 mb-2">
                <span className="badge bg-light text-dark border text-capitalize">
                  {donation.category}
                </span>
                <span
                  className={`badge bg-${STATUS_BADGE[donation.status] || "secondary"} text-capitalize`}
                >
                  {donation.status}
                </span>
              </div>

              <h1 className="h3 fw-bold mb-3">{donation.title}</h1>

              {donation.description && (
                <p className="text-muted mb-3">{donation.description}</p>
              )}

              <ul className="list-group list-group-flush mb-4">
                {donation.itemType && (
                  <li className="list-group-item px-0">
                    <strong>Item Type:</strong> {donation.itemType}
                  </li>
                )}
                {donation.quantity && (
                  <li className="list-group-item px-0">
                    <strong>Quantity:</strong> {donation.quantity}
                  </li>
                )}
                {donation.estimatedMeals != null && (
                  <li className="list-group-item px-0">
                    <strong>Estimated servings:</strong> {donation.estimatedMeals}
                  </li>
                )}
                {donation.expiryDate && (
                  <li className="list-group-item px-0">
                    <strong>Expiry Date:</strong>{" "}
                    {new Date(donation.expiryDate).toLocaleDateString()}
                  </li>
                )}
                <li className="list-group-item px-0">
                  <strong>Pickup Address:</strong> {donation.pickupAddress}
                </li>
                <li className="list-group-item px-0">
                  <strong>Posted On:</strong>{" "}
                  {new Date(donation.createdAt).toLocaleString()}
                </li>
                {donation.claimedBy && (
                  <li className="list-group-item px-0">
                    <strong>Claimed By NGO:</strong>{" "}
                    {donation.claimedBy.organizationName || donation.claimedBy.name} (
                    {donation.claimedBy.email})
                  </li>
                )}
              </ul>

              <div className="d-flex gap-2 flex-wrap">
                {donation.status === "available" && (
                  <Link
                    to={`/donor/donations/${donation._id}/edit`}
                    className="btn btn-primary"
                  >
                    Edit Donation
                  </Link>
                )}
                {donation.status === "available" && (
                  <button
                    className="btn btn-outline-danger"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? "Deleting..." : "Delete Donation"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
