import { useState } from "react";
import { Link } from "../../context/RouterContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import aiService from "../../services/aiService.js";
import DonationCard from "../../components/DonationCard.jsx";

export default function AIChat() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: 'Try: "Show urgent food donations near me" or "clothes within 8 km". I turn that into a database search — I never query MongoDB myself.',
    },
  ]);
  const [donations, setDonations] = useState([]);
  const [filters, setFilters] = useState(null);
  const [loading, setLoading] = useState(false);

  const approved = user?.verificationStatus === "approved";

  const send = async (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    setQuery("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    const run = async (coords) => {
      try {
        const res = await aiService.chatSearch({
          query: text,
          latitude: coords?.lat,
          longitude: coords?.lng,
        });
        setFilters(res.filters);
        setDonations(res.donations || []);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: `Found ${res.count} donation(s). Filters used: ${JSON.stringify(res.filters)}.`,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: err.message || "Chat search failed." },
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => run({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              text: "I could not access your location, so I’ll search without a distance limit.",
            },
          ]);
          run(null);
        }
      );
    } else {
      run(null);
    }
  };

  if (!approved) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">AI search is available after admin approval.</div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 fw-bold">AI chat assistant</h1>
      <p className="text-muted">
        Describe what you need. The model returns search filters; EcoShare queries MongoDB with those filters.
      </p>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body" style={{ minHeight: "220px" }}>
          {messages.map((m, i) => (
            <div
              key={i}
              className={`mb-2 p-2 rounded ${m.role === "user" ? "bg-success-subtle" : "bg-light"}`}
            >
              <small className="text-muted text-uppercase">{m.role}</small>
              <div>{m.text}</div>
            </div>
          ))}
          {loading && <div className="small text-muted">Searching...</div>}
        </div>
        <form className="card-footer d-flex gap-2" onSubmit={send}>
          <input
            className="form-control"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Show urgent food donations near me"
          />
          <button className="btn btn-success" type="submit" disabled={loading}>
            Send
          </button>
        </form>
      </div>

      {filters && (
        <p className="small text-muted">
          Last filters: category={String(filters.category)} · radius={String(filters.radiusKm)} km ·
          urgency={filters.urgency}
        </p>
      )}

      <div className="row g-4">
        {donations.map((d) => (
          <div className="col-md-6 col-lg-4" key={d._id}>
            <DonationCard
              donation={d}
              to={`/ngo/donations/${d._id}`}
              footer={
                <Link to={`/ngo/donations/${d._id}`} className="btn btn-primary btn-sm">
                  Open
                </Link>
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
