import { useEffect, useState, useCallback } from "react";
import { Link } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";
import { getAssetUrl } from "../../services/api.js";

const STATUS_BADGE = {
  available: "success",
  claimed: "primary",
  collected: "secondary",
  expired: "danger",
};

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      const res = await donationService.getMyDonations(params);
      setDonations(res.donations || []);
    } catch (err) {
      setError(err.message || "Failed to load your donations.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await donationService.deleteDonation(id);
      setDonations((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete donation.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">My Donations</h1>
          <p className="text-muted mb-0">View, edit, or manage your donation history.</p>
        </div>
        <Link to="/donor/create" className="btn btn-success fw-semibold">
          + New Donation
        </Link>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex gap-3 flex-wrap align-items-center">
          <div>
            <label htmlFor="statusFilter" className="form-label small text-muted mb-1">
              Status
            </label>
            <select
              id="statusFilter"
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="available">Available</option>
              <option value="claimed">Claimed</option>
              <option value="collected">Collected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div>
            <label htmlFor="categoryFilter" className="form-label small text-muted mb-1">
              Category
            </label>
            <select
              id="categoryFilter"
              className="form-select form-select-sm"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="food">Food</option>
              <option value="clothes">Clothes</option>
              <option value="books">Books</option>
              <option value="furniture">Furniture</option>
              <option value="electronics">Electronics</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="ms-auto align-self-end">
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={fetchDonations}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && donations.length === 0 && (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <div className="display-5 mb-2">📦</div>
            <h5 className="fw-bold">No donations found</h5>
            <p className="text-muted mb-3">
              {statusFilter || categoryFilter
                ? "Try clearing your filters."
                : "Create your first donation to help an NGO nearby."}
            </p>
            <Link to="/donor/create" className="btn btn-success btn-sm">
              Create Donation
            </Link>
          </div>
        </div>
      )}

      {!loading && donations.length > 0 && (
        <div className="row g-4">
          {donations.map((d) => (
            <div className="col-md-6 col-lg-4" key={d._id}>
              <div className="card border-0 shadow-sm h-100">
                {d.imageUrl ? (
                  <img
                    src={getAssetUrl(d.imageUrl)}
                    alt={d.title}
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
                      {d.category}
                    </span>
                    <span
                      className={`badge bg-${STATUS_BADGE[d.status] || "secondary"} text-capitalize`}
                    >
                      {d.status}
                    </span>
                  </div>

                  <h5 className="card-title fw-bold mb-1">{d.title}</h5>
                  {d.quantity && (
                    <p className="small text-muted mb-1">
                      <strong>Qty:</strong> {d.quantity}
                    </p>
                  )}
                  <p className="small text-muted mb-2">
                    <strong>Pickup:</strong> {d.pickupAddress}
                  </p>
                  <p className="small text-muted mt-auto mb-3">
                    Posted {new Date(d.createdAt).toLocaleDateString()}
                  </p>

                  <div className="d-flex gap-2">
                    <Link
                      to={`/donor/donations/${d._id}`}
                      className="btn btn-outline-success btn-sm flex-grow-1"
                    >
                      Details
                    </Link>
                    {d.status === "available" && (
                      <Link
                        to={`/donor/donations/${d._id}/edit`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        Edit
                      </Link>
                    )}
                    {d.status === "available" && (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(d._id, d.title)}
                        disabled={deletingId === d._id}
                      >
                        {deletingId === d._id ? "..." : "Delete"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
