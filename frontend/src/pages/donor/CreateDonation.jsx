import { useState } from "react";
import { Link, useNavigate } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";
import aiService from "../../services/aiService.js";
import mapService from "../../services/mapService.js";

const CATEGORIES = [
  { value: "food", label: "Food" },
  { value: "clothes", label: "Clothes" },
  { value: "books", label: "Books" },
  { value: "furniture", label: "Furniture" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
];

export default function CreateDonation() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: "food",
    itemType: "",
    quantity: "",
    estimatedMeals: "",
    expiryDate: "",
    description: "",
    pickupAddress: "",
    latitude: "",
    longitude: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState("");
  const [aiNote, setAiNote] = useState("");

  // Do not revoke the preview URL on unmount — ReviewDonation still needs it.

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setPreviewUrl("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      (geoError) => {
        const messages = {
          1: "Location permission was denied. Allow location access in your browser/Mac settings, or enter coordinates manually.",
          2: "Location is currently unavailable (check Wi-Fi or Mac Location Services). You can enter coordinates manually or leave them blank.",
          3: "Location request timed out. Try again, or enter coordinates manually.",
        };
        setError(
          messages[geoError.code] ||
            "Could not get your location. You can enter coordinates manually or leave them blank."
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleGeocodeAddress = async () => {
    if (form.pickupAddress.trim().length < 5) {
      setError("Enter a complete pickup address before looking it up.");
      return;
    }
    setGeocoding(true);
    setError("");
    try {
      const response = await mapService.geocodeAddress(form.pickupAddress.trim());
      const [longitude, latitude] = response.location.coordinates;
      setForm((current) => ({
        ...current,
        longitude: String(longitude),
        latitude: String(latitude),
        pickupAddress: response.formattedAddress || current.pickupAddress,
      }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setGeocoding(false);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile) {
      setError("Choose a photo first, then click Analyse with AI.");
      return;
    }
    setAnalyzing(true);
    setError("");
    setAiNote("");
    try {
      const res = await aiService.analyzeImage(imageFile);
      const a = res.analysis;
      setForm((prev) => ({
        ...prev,
        title: a.title || prev.title,
        category: a.category || prev.category,
        itemType: a.itemType || prev.itemType,
        quantity: a.quantity || prev.quantity,
        description: a.description || prev.description,
        expiryDate: a.expiryDate || prev.expiryDate,
      }));
      const confidencePct = Math.round((a.confidence || 0) * 100);
      const warning = a.lowConfidence
        ? `AI is only ${confidencePct}% confident. Please check every field before publishing.`
        : `AI filled the form (${confidencePct}% confidence). Review everything, then publish or open Review.`;
      setAiNote([warning, a.notes].filter(Boolean).join(" "));
    } catch (err) {
      setError(err.message || "AI analysis failed. You can still fill the form yourself.");
    } finally {
      setAnalyzing(false);
    }
  };

  const goToReview = () => {
    navigate("/donor/review", {
      state: { form, imageFile, previewUrl, analysisNote: aiNote },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Multipart FormData is required when uploading an image file
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("category", form.category);
      formData.append("itemType", form.itemType.trim());
      formData.append("quantity", form.quantity.trim());
      formData.append("estimatedMeals", form.estimatedMeals);
      formData.append("description", form.description.trim());
      formData.append("pickupAddress", form.pickupAddress.trim());

      if (form.expiryDate) {
        formData.append("expiryDate", form.expiryDate);
      }
      if (form.longitude !== "") {
        formData.append("longitude", form.longitude);
      }
      if (form.latitude !== "") {
        formData.append("latitude", form.latitude);
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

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
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h3 fw-bold mb-1">Create Donation</h1>
              <p className="text-muted mb-0">
                Upload a photo and let AI fill the details, then review before publishing.
              </p>
            </div>
            <Link to="/donor/my-donations" className="btn btn-outline-secondary btn-sm">
              My Donations
            </Link>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}
              {aiNote && (
                <div className="alert alert-info py-2" role="status">
                  {aiNote}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Photo Upload */}
                <div className="mb-4">
                  <label htmlFor="image" className="form-label fw-semibold">
                    Item Photo <small className="text-muted fw-normal">(optional, max 5 MB)</small>
                  </label>
                  <input
                    type="file"
                    id="image"
                    name="image"
                    className="form-control"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageChange}
                  />
                  {previewUrl && (
                    <div className="mt-3 text-center">
                      <img
                        src={previewUrl}
                        alt="Donation preview"
                        className="img-thumbnail"
                        style={{ maxHeight: "240px", objectFit: "cover" }}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline-success mt-3"
                    onClick={handleAnalyze}
                    disabled={analyzing || !imageFile}
                  >
                    {analyzing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                        Analysing photo...
                      </>
                    ) : (
                      "🤖 Analyse with AI"
                    )}
                  </button>
                </div>

                {/* Title & Category */}
                <div className="row g-3 mb-3">
                  <div className="col-md-7">
                    <label htmlFor="title" className="form-label fw-semibold">
                      Title <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      className="form-control"
                      placeholder="e.g., 20 Packed Veg Meals"
                      value={form.title}
                      onChange={handleChange}
                      required
                      minLength={3}
                    />
                  </div>
                  <div className="col-md-5">
                    <label htmlFor="category" className="form-label fw-semibold">
                      Category <span className="text-danger">*</span>
                    </label>
                    <select
                      id="category"
                      name="category"
                      className="form-select"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {form.category === "food" && (
                  <div className="mb-3">
                    <label htmlFor="estimatedMeals" className="form-label fw-semibold">
                      Estimated servings (optional)
                    </label>
                    <input
                      type="number"
                      id="estimatedMeals"
                      name="estimatedMeals"
                      className="form-control"
                      min="0"
                      max="10000"
                      step="1"
                      value={form.estimatedMeals}
                      onChange={handleChange}
                    />
                    <div className="form-text">
                      Used for the platform’s meals-provided impact total.
                    </div>
                  </div>
                )}

                {/* Item Type & Quantity */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="itemType" className="form-label fw-semibold">
                      Item Type
                    </label>
                    <input
                      type="text"
                      id="itemType"
                      name="itemType"
                      className="form-control"
                      placeholder="e.g., Cooked rice, Winter jackets, Textbooks"
                      value={form.itemType}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="quantity" className="form-label fw-semibold">
                      Quantity
                    </label>
                    <input
                      type="text"
                      id="quantity"
                      name="quantity"
                      className="form-control"
                      placeholder="e.g., 20 boxes / 5 kg / 10 books"
                      value={form.quantity}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Expiry Date */}
                <div className="mb-3">
                  <label htmlFor="expiryDate" className="form-label fw-semibold">
                    Expiry Date{" "}
                    <small className="text-muted fw-normal">
                      {form.category === "food" ? "(recommended for food items)" : "(optional)"}
                    </small>
                  </label>
                  <input
                    type="date"
                    id="expiryDate"
                    name="expiryDate"
                    className="form-control"
                    value={form.expiryDate}
                    onChange={handleChange}
                  />
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label htmlFor="description" className="form-label fw-semibold">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    className="form-control"
                    rows={3}
                    placeholder="Condition, packaging notes, best pickup hours..."
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                {/* Pickup Address */}
                <div className="mb-3">
                  <label htmlFor="pickupAddress" className="form-label fw-semibold">
                    Pickup Address <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="pickupAddress"
                    name="pickupAddress"
                    className="form-control"
                    placeholder="Street, Landmark, City, PIN"
                    value={form.pickupAddress}
                    onChange={handleChange}
                    required
                    minLength={5}
                  />
                </div>

                {/* Optional Geo Coordinates */}
                <div className="border rounded p-3 mb-4 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-semibold small">
                      Pickup Coordinates (optional — helps NGOs find nearby items)
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm"
                        onClick={handleGeocodeAddress}
                        disabled={geocoding}
                      >
                        {geocoding ? "Looking up..." : "Find address"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm"
                        onClick={handleUseCurrentLocation}
                        disabled={locating}
                      >
                        {locating ? "Locating..." : "Use current location"}
                      </button>
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label htmlFor="latitude" className="form-label small text-muted mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        id="latitude"
                        name="latitude"
                        className="form-control form-control-sm"
                        placeholder="e.g., 28.6139"
                        value={form.latitude}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label htmlFor="longitude" className="form-label small text-muted mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        id="longitude"
                        name="longitude"
                        className="form-control form-control-sm"
                        placeholder="e.g., 77.2090"
                        value={form.longitude}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-success fw-bold px-4"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        />
                        Saving Donation...
                      </>
                    ) : (
                      "Publish Donation"
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-success"
                    onClick={goToReview}
                    disabled={!form.title || !form.pickupAddress}
                  >
                    Review first
                  </button>
                  <Link to="/donor/dashboard" className="btn btn-outline-secondary">
                    Cancel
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
