/**
 * Home page — public landing page for EcoShare AI.
 */
import { Link } from "../context/RouterContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { isAuthenticated, role } = useAuth();

  const ctaLink =
    isAuthenticated
      ? role === "admin"
        ? "/admin/dashboard"
        : role === "ngo"
        ? "/ngo/dashboard"
        : "/donor/dashboard"
      : "/register";

  return (
    <div>
      {/* Hero section */}
      <section className="bg-success text-white py-5">
        <div className="container text-center py-4">
          <h1 className="display-4 fw-bold mb-3">
            🌿 EcoShare <span className="text-warning">AI</span>
          </h1>
          <p className="lead mb-4 mx-auto" style={{ maxWidth: "600px" }}>
            AI-powered donation platform connecting generous donors with NGOs
            that need resources most. Upload a photo — our AI does the rest.
          </p>
          <Link
            to={ctaLink}
            className="btn btn-warning btn-lg fw-bold px-5 me-2"
          >
            {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}
          </Link>
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-outline-light btn-lg px-4">
              Sign In
            </Link>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-5 bg-light">
        <div className="container">
          <h2 className="h3 fw-bold text-center mb-5">How EcoShare AI Works</h2>
          <div className="row g-4 text-center">
            {[
              {
                icon: "📸",
                step: "1",
                title: "Donor Uploads Photo",
                body: "Take a photo of food, clothes, books, or any item you want to donate.",
              },
              {
                icon: "🤖",
                step: "2",
                title: "AI Analyses It",
                body: "Our AI identifies the item, estimates quantity, and fills in the donation form automatically.",
              },
              {
                icon: "🤝",
                step: "3",
                title: "NGO Claims It",
                body: "Verified NGOs search, discover, and claim nearby donations using AI-powered search.",
              },
              {
                icon: "🗺️",
                step: "4",
                title: "Pickup & Redistribution",
                body: "Google Maps navigation guides the NGO to the donor for a smooth pickup.",
              },
            ].map((item) => (
              <div className="col-sm-6 col-lg-3" key={item.step}>
                <div className="card border-0 shadow-sm h-100 py-3">
                  <div className="card-body">
                    <div className="display-5 mb-2">{item.icon}</div>
                    <span className="badge bg-success mb-2">Step {item.step}</span>
                    <h5 className="fw-bold">{item.title}</h5>
                    <p className="text-muted small">{item.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA bottom */}
      {!isAuthenticated && (
        <section className="py-5">
          <div className="container text-center">
            <h2 className="h3 fw-bold mb-3">Ready to make a difference?</h2>
            <p className="text-muted mb-4">
              Join donors and NGOs across India using EcoShare AI.
            </p>
            <Link to="/register?role=donor" className="btn btn-success btn-lg me-2">
              I'm a Donor
            </Link>
            <Link to="/register?role=ngo" className="btn btn-outline-success btn-lg">
              I'm an NGO
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
