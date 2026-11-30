import { useState } from "react";
import { Link, useSearchParams } from "../context/RouterContext.jsx";
import authService from "../services/authService.js";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!token) {
      setError("This reset link is incomplete. Request a new one.");
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await authService.resetPassword(token, password);
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: 520 }}>
        <div className="card-body p-4">
          <h1 className="h3 fw-bold">Choose a new password</h1>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {token ? (
            <form onSubmit={submit}>
              <label htmlFor="new-password" className="form-label">New password</label>
              <input
                id="new-password"
                type="password"
                className="form-control mb-3"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />
              <button className="btn btn-success w-100" disabled={loading}>
                {loading ? "Saving..." : "Reset password"}
              </button>
            </form>
          ) : (
            <p className="text-muted">This reset link is missing its token.</p>
          )}
          {message && <Link to="/login" className="btn btn-outline-success mt-3">Sign in</Link>}
        </div>
      </div>
    </div>
  );
}
