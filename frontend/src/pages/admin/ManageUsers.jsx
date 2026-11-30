/**
 * ManageUsers — Admin can block, unblock, or delete any user (non-admin).
 */
import { useEffect, useState, useCallback } from "react";
import api from "../../services/api.js";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [filterRole, setFilterRole] = useState(""); // "" means all

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const url = filterRole ? `/admin/users?role=${filterRole}` : "/admin/users";
      const res = await api.get(url);
      // Exclude admin accounts from the display (admins manage themselves via seed)
      setUsers((res.users || []).filter((u) => u.role !== "admin"));
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [filterRole]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleBlock = async (id) => {
    if (!window.confirm("Block this user? They will be logged out immediately."))
      return;
    setActionLoading(id);
    try {
      await api.put(`/admin/users/${id}/block`);
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isActive: false } : u))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnblock = async (id) => {
    setActionLoading(id);
    try {
      await api.put(`/admin/users/${id}/unblock`);
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isActive: true } : u))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (
      !window.confirm(
        `Permanently delete ${name}? This cannot be undone.`
      )
    )
      return;
    setActionLoading(id);
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const roleBadge = (role) => {
    const colors = { donor: "success", ngo: "primary" };
    return (
      <span className={`badge bg-${colors[role] || "secondary"} text-capitalize`}>
        {role}
      </span>
    );
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-0">👥 Manage Users</h1>
          <p className="text-muted mb-0">Block, unblock, or delete accounts</p>
        </div>

        {/* Role filter */}
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            <option value="donor">Donors</option>
            <option value="ngo">NGOs</option>
          </select>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={fetchUsers}
            disabled={loading}
          >
            🔄
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && users.length === 0 && !error && (
        <div className="text-center py-5 text-muted">
          <div className="display-5 mb-3">🙈</div>
          <p>No users found.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className={!u.isActive ? "table-secondary" : ""}>
                  <td className="fw-semibold">
                    {u.name}
                    {u.organizationName && (
                      <small className="d-block text-muted">
                        {u.organizationName}
                      </small>
                    )}
                  </td>
                  <td>{u.email}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td>
                    <span
                      className={`badge ${
                        u.isActive ? "bg-success" : "bg-secondary"
                      }`}
                    >
                      {u.isActive ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td>
                    <small className="text-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </small>
                  </td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap">
                      {u.isActive ? (
                        <button
                          className="btn btn-warning btn-sm"
                          onClick={() => handleBlock(u._id)}
                          disabled={actionLoading === u._id}
                        >
                          Block
                        </button>
                      ) : (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleUnblock(u._id)}
                          disabled={actionLoading === u._id}
                        >
                          Unblock
                        </button>
                      )}
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(u._id, u.name)}
                        disabled={actionLoading === u._id}
                      >
                        Delete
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
