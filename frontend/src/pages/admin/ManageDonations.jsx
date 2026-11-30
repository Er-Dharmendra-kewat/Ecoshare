import { useCallback, useEffect, useState } from "react";
import adminService from "../../services/adminService.js";

const STATUS_BADGE = {
  available: "success",
  claimed: "primary",
  collected: "secondary",
  expired: "danger",
};

export default function ManageDonations() {
  const [donations, setDonations] = useState([]);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (status) params.status = status;
      if (category) params.category = category;
      const res = await adminService.getDonations(params);
      setDonations(res.donations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, category]);

  useEffect(() => {
    load();
  }, [load]);

  const expireNow = async () => {
    try {
      const res = await adminService.expireDonations();
      setMessage(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await adminService.deleteDonation(id);
      setDonations((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-0">All donations</h1>
          <p className="text-muted mb-0">Monitor listings and run the food-expiry sweep.</p>
        </div>
        <button className="btn btn-outline-danger btn-sm" onClick={expireNow}>
          Mark expired food now
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex gap-2 mb-3">
        <select className="form-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="claimed">Claimed</option>
          <option value="collected">Collected</option>
          <option value="expired">Expired</option>
        </select>
        <select className="form-select w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          <option value="food">Food</option>
          <option value="clothes">Clothes</option>
          <option value="books">Books</option>
          <option value="furniture">Furniture</option>
          <option value="electronics">Electronics</option>
          <option value="other">Other</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Donor</th>
                <th>Claimed by</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d._id}>
                  <td>
                    <strong>{d.title}</strong>
                    <div className="small text-muted">{d.pickupAddress}</div>
                  </td>
                  <td className="text-capitalize">{d.category}</td>
                  <td>
                    <span className={`badge bg-${STATUS_BADGE[d.status]} text-capitalize`}>{d.status}</span>
                  </td>
                  <td>{d.donor?.name || "—"}</td>
                  <td>{d.claimedBy?.organizationName || d.claimedBy?.name || "—"}</td>
                  <td>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => remove(d._id, d.title)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {donations.length === 0 && <p className="text-muted">No donations found.</p>}
        </div>
      )}
    </div>
  );
}
