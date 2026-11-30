/**
 * VerifyNGOs — Admin can approve or reject pending NGO registrations.
 */
import { useEffect, useState, useCallback } from "react";
import api, { getAssetUrl } from "../../services/api.js";

export default function VerifyNGOs() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null); // id of the row being processed

  const fetchPending = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/ngos/pending");
      setNgos(res.ngos || []);
    } catch (err) {
      setError(err.message || "Failed to load pending NGOs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleApprove = async (id) => {
    if (!window.confirm("Approve this NGO application?")) return;
    setActionLoading(id);
    setError("");
    setSuccess("");
    try {
      const res = await api.put(`/admin/ngos/${id}/approve`);
      setNgos((prev) => prev.filter((n) => n._id !== id));
      setSuccess(res.message || "NGO approved successfully.");
    } catch (err) {
      setError(err.message || "Approve failed.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt(
      "Optional: Enter a reason for rejection (shown to the NGO):"
    );
    if (reason === null) return; // user pressed Cancel
    setActionLoading(id);
    setError("");
    setSuccess("");
    try {
      const res = await api.put(`/admin/ngos/${id}/reject`, { reason });
      setNgos((prev) => prev.filter((n) => n._id !== id));
      setSuccess(res.message || "NGO rejected.");
    } catch (err) {
      setError(err.message || "Reject failed.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold mb-0">🔎 Verify NGOs</h1>
          <p className="text-muted mb-0">Review pending NGO registrations</p>
        </div>
        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={fetchPending}
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && ngos.length === 0 && (
        <div className="text-center py-5 text-muted">
          <div className="display-5 mb-3">🎉</div>
          <p className="fs-5">No pending NGO applications. All caught up!</p>
        </div>
      )}

      {/* Table */}
      {!loading && ngos.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Organization</th>
                <th>Contact</th>
                <th>Reg. Number</th>
                <th>Document</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ngos.map((ngo) => (
                <tr key={ngo._id}>
                  <td>
                    <p className="fw-semibold mb-0">{ngo.organizationName}</p>
                    {ngo.description && (
                      <small className="text-muted">{ngo.description}</small>
                    )}
                  </td>
                  <td>
                    <p className="mb-0">{ngo.name}</p>
                    <small className="text-muted">{ngo.email}</small>
                    {ngo.phone && <small className="d-block text-muted">{ngo.phone}</small>}
                  </td>
                  <td>
                    <code>{ngo.registrationNumber}</code>
                  </td>
                  <td>
                    {ngo.registrationDocumentUrl ? (
                      <a
                        href={getAssetUrl(ngo.registrationDocumentUrl)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View document
                      </a>
                    ) : (
                      <span className="text-muted">Not uploaded</span>
                    )}
                  </td>
                  <td>
                    <small className="text-muted">
                      {new Date(ngo.createdAt).toLocaleDateString()}
                    </small>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleApprove(ngo._id)}
                        disabled={actionLoading === ngo._id}
                      >
                        {actionLoading === ngo._id ? (
                          <span className="spinner-border spinner-border-sm" />
                        ) : (
                          "✓ Approve"
                        )}
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleReject(ngo._id)}
                        disabled={actionLoading === ngo._id}
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
