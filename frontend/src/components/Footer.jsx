import { Link } from "../context/RouterContext.jsx";

export default function Footer() {
  return (
    <footer className="bg-dark text-white-50 py-4 mt-auto">
      <div className="container d-flex flex-wrap justify-content-between gap-3">
        <div>
          <strong className="text-white">🌿 EcoShare AI</strong>
          <p className="small mb-0">Donation matching for donors and verified NGOs.</p>
        </div>
        <div className="d-flex gap-3 small">
          <Link className="text-white-50 text-decoration-none" to="/">
            Home
          </Link>
          <Link className="text-white-50 text-decoration-none" to="/register">
            Register
          </Link>
          <Link className="text-white-50 text-decoration-none" to="/login">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
