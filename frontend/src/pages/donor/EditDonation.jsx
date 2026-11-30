import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "../../context/RouterContext.jsx";
import donationService from "../../services/donationService.js";
import mapService from "../../services/mapService.js";

const CATEGORIES = [
  { value: "food", label: "Food" },
  { value: "clothes", label: "Clothes" },
  { value: "books", label: "Books" },
  { value: "furniture", label: "Furniture" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
];

export default function EditDonation() {
  const { id } = useParams();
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

  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDonation = async () => {
      setLoading(true);
      try {
        const res = await donationService.getDonationById(id);
        const d = res.donation;
        if (d.status !== "available") {
          setError(`Cannot edit a donation with status "${d.status}".`);
        }
        setForm({
          title: d.title || "",
          category: d.category || "food",
          itemType: d.itemType || "",
          quantity: d.quantity || "",
          estimatedMeals: d.estimatedMeals ?? "",
          expiryDate: d.expiryDate ? d.expiryDate.slice(0, 10) : "",
          description: d.description || "",
          pickupAddress: d.pickupAddress || "",
          longitude: d.location?.coordinates?.[0] ?? "",
          latitude: d.location?.coordinates?.[1] ?? "",
        });
        setExistingImageUrl(d.imageUrl || "");
      } catch (err) {
        setError(err.message || "Failed to load donation.");
      } finally {
        setLoading(false);
      }
    };

    loadDonation();
  }, [id]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("category", form.category);
      formData.append("itemType", form.itemType.trim());
      formData.append("quantity", form.quantity.trim());
      formData.append("estimatedMeals", form.estimatedMeals);
      formData.append("description", form.description.trim());
      formData.append("pickupAddress", form.pickupAddress.trim());
      formData.append("expiryDate", form.expiryDate);
      if (form.longitude !== "") formData.append("longitude", form.longitude);
      if (form.latitude !== "") formData.append("latitude", form.latitude);
      if (imageFile) formData.append("image", imageFile);

      await donationService.updateDonation(id, formData);
      navigate(`/donor/donations/${id}`);
    } catch (err) {
      setError(err.message || "Failed to update donation.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="h3 fw-bold mb-0">Edit Donation</h1>
            <Link to={`/donor/donations/${id}`} className="btn btn-outline-secondary btn-sm">
              Back to Details
            </Link>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="edit-image" className="form-label fw-semibold">
                    Replace Photo <small className="text-muted fw-normal">(optional)</small>
                  </label>
                  <input
                    type="file"
                    id="edit-image"
                    className="form-control"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageChange}
                  />
                  {(previewUrl || existingImageUrl) && (
                    <div className="mt-3 text-center">
                      <img
                        src={previewUrl || existingImageUrl}
                        alt="Donation"
                        className="img-thumbnail"
                        style={{ maxHeight: "220px", objectFit: "cover" }}
                      />
                    </div>
                  )}
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-7">
                    <label htmlFor="edit-title" className="form-label fw-semibold">
                      Title *
                    </label>
                    <input
                      type="text"
                      id="edit-title"
                      name="title"
                      className="form-control"
                      value={form.title}
                      onChange={handleChange}
                      required
                      minLength={3}
                    />
                  </div>
                  <div className="col-md-5">
                    <label htmlFor="edit-category" className="form-label fw-semibold">
                      Category *
                    </label>
                    <select
                      id="edit-category"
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

                {form.category === "food" && (
                  <div className="mb-3">
                    <label htmlFor="edit-estimatedMeals" className="form-label fw-semibold">
                      Estimated servings
                    </label>
                    <input
                      id="edit-estimatedMeals"
                      name="estimatedMeals"
                      type="number"
                      min="0"
                      max="10000"
                      step="1"
                      className="form-control"
                      value={form.estimatedMeals}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="edit-itemType" className="form-label fw-semibold">
                      Item Type
                    </label>
                    <input
                      type="text"
                      id="edit-itemType"
                      name="itemType"
                      className="form-control"
                      value={form.itemType}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="edit-quantity" className="form-label fw-semibold">
                      Quantity
                    </label>
                    <input
                      type="text"
                      id="edit-quantity"
                      name="quantity"
                      className="form-control"
                      value={form.quantity}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="edit-expiryDate" className="form-label fw-semibold">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    id="edit-expiryDate"
                    name="expiryDate"
                    className="form-control"
                    value={form.expiryDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="edit-description" className="form-label fw-semibold">
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    name="description"
                    className="form-control"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="edit-pickupAddress" className="form-label fw-semibold">
                    Pickup Address *
                  </label>
                  <div className="input-group">
                    <input
                      type="text"
                      id="edit-pickupAddress"
                      name="pickupAddress"
                      className="form-control"
                      value={form.pickupAddress}
                      onChange={handleChange}
                      required
                      minLength={5}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-success"
                      onClick={handleGeocodeAddress}
                      disabled={geocoding}
                    >
                      {geocoding ? "Looking up..." : "Find address"}
                    </button>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary fw-bold px-4"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <Link to={`/donor/donations/${id}`} className="btn btn-outline-secondary">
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
