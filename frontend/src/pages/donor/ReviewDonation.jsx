import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";

const CATEGORIES = [
  { value: "food", label: "Food" },
  { value: "clothes", label: "Clothes" },
  { value: "books", label: "Books" },
  { value: "furniture", label: "Furniture" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
];

export default function ReviewDonation() {
  const location = useLocation();
  const navigate = useNavigate();
  const draft = location.state;

  const [form, setForm] = useState(draft?.form || null);
  const [imageFile] = useState(draft?.imageFile || null);
  const [previewUrl] = useState(draft?.previewUrl || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!draft?.form) {
      navigate("/donor/create", { replace: true });
    }
  }, [draft, navigate]);

  if (!form) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("category", form.category);
      formData.append("itemType", form.itemType.trim());
      formData.append("quantity", form.quantity.trim());
      formData.append("estimatedMeals", form.estimatedMeals || "");
      formData.append("description", form.description.trim());
      formData.append("pickupAddress", form.pickupAddress.trim());
      if (form.expiryDate) formData.append("expiryDate", form.expiryDate);
      if (form.longitude !== "") formData.append("longitude", form.longitude);
      if (form.latitude !== "") formData.append("latitude", form.latitude);
      if (imageFile) formData.append("image", imageFile);

      const res = await donationService.createDonation(formData);
      navigate(`/donor/donations/${res.donation._id}`);
    } catch (err) {
      setError(err.message || "Failed to create donation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <h1 className="h3 fw-bold mb-1">Review donation</h1>
          <p className="text-muted mb-4">
            Check the AI-filled details. Edit anything that looks wrong, then publish.
          </p>
          {draft?.analysisNote && (
            <div className="alert alert-info">{draft.analysisNote}</div>
          )}
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              {previewUrl && (
                <div className="text-center mb-4">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="img-thumbnail"
                    style={{ maxHeight: "220px", objectFit: "cover" }}
                  />
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-3">
                  <div className="col-md-7">
                    <label className="form-label fw-semibold" htmlFor="review-title">
                      Title *
                    </label>
                    <input
                      id="review-title"
                      name="title"
                      className="form-control"
                      value={form.title}
                      onChange={handleChange}
                      required
                      minLength={3}
                    />
                  </div>
                  {form.category === "food" && (
                    <div className="mb-3">
                      <label className="form-label fw-semibold" htmlFor="review-estimatedMeals">
                        Estimated servings
                      </label>
                      <input
                        id="review-estimatedMeals"
                        name="estimatedMeals"
                        type="number"
                        min="0"
                        max="10000"
                        step="1"
                        className="form-control"
                        value={form.estimatedMeals || ""}
                        onChange={handleChange}
                      />
                    </div>
                  )}
                  <div className="col-md-5">
                    <label className="form-label fw-semibold" htmlFor="review-category">
                      Category *
                    </label>
                    <select
                      id="review-category"
                      name="category"
                      className="form-select"
                      value={form.category}
                      onChange={handleChange}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="review-itemType">
                      Item type
                    </label>
                    <input
                      id="review-itemType"
                      name="itemType"
                      className="form-control"
                      value={form.itemType}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="review-quantity">
                      Quantity
                    </label>
                    <input
                      id="review-quantity"
                      name="quantity"
                      className="form-control"
                      value={form.quantity}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="review-expiry">
                    Expiry date
                  </label>
                  <input
                    id="review-expiry"
                    type="date"
                    name="expiryDate"
                    className="form-control"
                    value={form.expiryDate}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="review-desc">
                    Description
                  </label>
                  <textarea
                    id="review-desc"
                    name="description"
                    className="form-control"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold" htmlFor="review-address">
                    Pickup address *
                  </label>
                  <input
                    id="review-address"
                    name="pickupAddress"
                    className="form-control"
                    value={form.pickupAddress}
                    onChange={handleChange}
                    required
                    minLength={5}
                  />
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-success fw-bold" type="submit" disabled={submitting}>
                    {submitting ? "Publishing..." : "Confirm and publish"}
                  </button>
                  <Link to="/donor/create" className="btn btn-outline-secondary">
                    Back
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
