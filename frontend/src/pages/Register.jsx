/**
 * Register page — Donor OR NGO (admin registration is blocked server-side too).
 *
 * When role === "donor" only donor fields show.
 * When role === "ngo"   the NGO section slides in.
 *
 * Best practices applied:
 * - autocomplete="name" / "username" / "new-password" / "tel"
 * - type="email" for email, type="tel" for phone
 * - required on all mandatory fields
 * - Show/hide password toggle
 */
import { useState } from "react";
import { Link, useNavigate } from "../context/RouterContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: "donor",
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    // Donor
    donorType: "individual",
    // NGO
    organizationName: "",
    registrationNumber: "",
    description: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [registrationDocument, setRegistrationDocument] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Build the payload — only include fields relevant to the chosen role
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      phone: form.phone,
      address: form.address,
    };

    if (form.role === "donor") {
      payload.donorType = form.donorType;
    } else if (form.role === "ngo") {
      payload.organizationName = form.organizationName;
      payload.registrationNumber = form.registrationNumber;
      payload.description = form.description;
    }

    try {
      const body = new FormData();
      Object.entries(payload).forEach(([key, value]) => body.append(key, value));
      if (registrationDocument) {
        body.append("registrationDocument", registrationDocument);
      }
      await register(body);
      navigate("/login", {
        replace: true,
        state: {
          email: form.email,
          registrationSuccess:
            form.role === "ngo"
              ? "Account created. An admin must approve your NGO before you can browse donations."
              : "Account created. You can now sign in.",
        },
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    }
  };

  const isNgo = form.role === "ngo";

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-sm-11 col-md-9 col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <h1 className="h3 fw-bold text-center mb-1">Create an account</h1>
              <p className="text-muted text-center mb-4">
                Join EcoShare AI and start making a difference
              </p>

              {/* Error alert */}
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              {/* Registration form */}
              <form onSubmit={handleSubmit} noValidate>

                {/* ── Role selector ──────────────────────────── */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">I am a…</label>
                  <div className="d-flex gap-3">
                    {["donor", "ngo"].map((r) => (
                      <div className="form-check" key={r}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name="role"
                          id={`role-${r}`}
                          value={r}
                          checked={form.role === r}
                          onChange={handleChange}
                        />
                        <label
                          className="form-check-label text-capitalize fw-semibold"
                          htmlFor={`role-${r}`}
                        >
                          {r === "ngo" ? "NGO / Organization" : "Donor"}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Common fields ─────────────────────────── */}
                <div className="mb-3">
                  <label htmlFor="name" className="form-label fw-semibold">
                    Full name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="reg-email" className="form-label fw-semibold">
                    Email address
                  </label>
                  <input
                    type="email"
                    id="reg-email"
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

                <div className="mb-3">
                  <label htmlFor="new-password" className="form-label fw-semibold">
                    Password{" "}
                    <small className="text-muted fw-normal">(min 6 chars)</small>
                  </label>
                  <div className="input-group">
                    <input
                      type={showPass ? "text" : "password"}
                      id="new-password"
                      name="password"
                      className="form-control"
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                      minLength={6}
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

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="phone" className="form-label fw-semibold">
                      Phone <small className="text-muted fw-normal">(optional)</small>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="form-control"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="address" className="form-label fw-semibold">
                      Address <small className="text-muted fw-normal">(optional)</small>
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      className="form-control"
                      placeholder="City, State"
                      value={form.address}
                      onChange={handleChange}
                      autoComplete="street-address"
                    />
                  </div>
                </div>

                {/* ── Donor-specific ────────────────────────── */}
                {!isNgo && (
                  <div className="mb-3">
                    <label htmlFor="donorType" className="form-label fw-semibold">
                      Donor type
                    </label>
                    <select
                      id="donorType"
                      name="donorType"
                      className="form-select"
                      value={form.donorType}
                      onChange={handleChange}
                    >
                      <option value="individual">Individual</option>
                      <option value="hotel">Hotel / Restaurant</option>
                      <option value="event organizer">Event Organizer</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                )}

                {/* ── NGO-specific ──────────────────────────── */}
                {isNgo && (
                  <div className="border rounded p-3 mb-3 bg-light">
                    <p className="fw-semibold mb-2 text-primary">
                      NGO Details
                    </p>
                    <div className="mb-3">
                      <label
                        htmlFor="organizationName"
                        className="form-label fw-semibold"
                      >
                        Organization name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="organizationName"
                        name="organizationName"
                        className="form-control"
                        placeholder="Helping Hands Trust"
                        value={form.organizationName}
                        onChange={handleChange}
                        required={isNgo}
                      />
                    </div>
                    <div className="mb-3">
                      <label
                        htmlFor="registrationNumber"
                        className="form-label fw-semibold"
                      >
                        Registration number <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="registrationNumber"
                        name="registrationNumber"
                        className="form-control"
                        placeholder="NGO-12345-2023"
                        value={form.registrationNumber}
                        onChange={handleChange}
                        required={isNgo}
                      />
                    </div>
                    <div className="mb-1">
                      <label
                        htmlFor="description"
                        className="form-label fw-semibold"
                      >
                        About your NGO{" "}
                        <small className="text-muted fw-normal">(optional)</small>
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        className="form-control"
                        rows={3}
                        placeholder="Brief description of your organization's mission"
                        value={form.description}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="mt-3">
                      <label
                        htmlFor="registrationDocument"
                        className="form-label fw-semibold"
                      >
                        Registration document (PDF, JPEG, or PNG, max 10 MB)
                        <span className="text-danger"> *</span>
                      </label>
                      <input
                        type="file"
                        id="registrationDocument"
                        name="registrationDocument"
                        className="form-control"
                        accept="application/pdf,image/jpeg,image/png"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          setRegistrationDocument(file);
                          setError("");
                        }}
                        required={isNgo}
                      />
                    </div>
                  </div>
                )}

                {/* NGO approval notice */}
                {isNgo && (
                  <div className="alert alert-info py-2 small mb-3" role="note">
                    <strong>⚡ Note:</strong> NGO accounts require admin approval
                    before you can claim donations or use NGO features.
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-success w-100 fw-bold mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      />
                      Creating account…
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <hr className="my-4" />
              <p className="text-center mb-0 text-muted small">
                Already have an account?{" "}
                <Link to="/login" className="text-success fw-semibold">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
