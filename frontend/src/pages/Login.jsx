/**
 * Login page.
 *
 * Best practices applied:
 * - type="email" gives mobile users the email keyboard
 * - autocomplete="username" / "current-password" triggers password manager
 * - required attribute triggers native browser validation
 * - Show/hide password toggle for usability
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "../context/RouterContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_HOME = {
  donor: "/donor/dashboard",
  ngo: "/ngo/dashboard",
  admin: "/admin/dashboard",
};

export default function Login() {
  const { login, loading, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) return;
    const home = ROLE_HOME[role] || "/";
    navigate(home, { replace: true });
  }, [isAuthenticated, role, navigate]);

  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.registrationSuccess || "");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(""); // Clear error on each keystroke
    setNotice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login({ email: form.email, password: form.password });
      // Go back to where they tried to visit, or their dashboard
      const from = location.state?.from?.pathname || ROLE_HOME[user.role] || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
      setNotice("");
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-sm-10 col-md-8 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <h1 className="h3 fw-bold text-center mb-1">Welcome back</h1>
              <p className="text-muted text-center mb-4">
                Sign in to your EcoShare AI account
              </p>

              {/* Error alert */}
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}
              {notice && (
                <div className="alert alert-success py-2" role="status">
                  {notice}
                </div>
              )}

              {/* Sign-in form — in its own <form> element as recommended */}
              <form onSubmit={handleSubmit} noValidate>
                {/* Email */}
                <div className="mb-3">
                  <label htmlFor="email" className="form-label fw-semibold">
                    Email address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="username"
                    spellCheck="false"
                    required
                  />
                </div>

                {/* Password with show/hide toggle */}
                <div className="mb-4">
                  <label htmlFor="current-password" className="form-label fw-semibold">
                    Password
                  </label>
                  <div className="input-group">
                    <input
                      type={showPass ? "text" : "password"}
                      id="current-password"
                      name="password"
                      className="form-control"
                      placeholder="Your password"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100 fw-bold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      />
                      Signing in…
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <p className="text-end small mt-3 mb-0">
                <Link to="/forgot-password" className="text-success">
                  Forgot your password?
                </Link>
              </p>

              <hr className="my-4" />
              <p className="text-center mb-0 text-muted small">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="text-success fw-semibold">
                  Register here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
