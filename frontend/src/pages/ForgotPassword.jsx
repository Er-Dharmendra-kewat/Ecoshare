import { useState } from "react";
import { Link } from "../context/RouterContext.jsx";
import authService from "../services/authService.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await authService.requestPasswordReset(email);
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
          <h1 className="h3 fw-bold">Reset your password</h1>
          <p className="text-muted">We’ll email a one-time reset link if the account exists.</p>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <label htmlFor="reset-email" className="form-label">Email address</label>
            <input
              id="reset-email"
              type="email"
              className="form-control mb-3"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <button className="btn btn-success w-100" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
          <p className="small text-center mt-3 mb-0">
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
