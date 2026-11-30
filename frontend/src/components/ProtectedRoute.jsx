/**
 * ProtectedRoute — wrap any route that requires authentication.
 *
 * Usage:
 *   <ProtectedRoute>            → any logged-in user
 *   <ProtectedRoute role="donor"> → donor only
 *   <ProtectedRoute role="ngo">   → ngo only
 *   <ProtectedRoute role="admin"> → admin only
 *
 * Unauthenticated users → /login
 * Wrong role            → their own dashboard (or / for guests)
 */
import { Navigate, useLocation } from "../context/RouterContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_HOME = {
  donor: "/donor/dashboard",
  ngo: "/ngo/dashboard",
  admin: "/admin/dashboard",
};

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, role: userRole, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="container py-5 text-center" role="status">
        <span className="spinner-border text-success" />
        <span className="visually-hidden">Checking your session...</span>
      </div>
    );
  }

  // Not logged in → go to login, remember where they were trying to go
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role → redirect to their own dashboard
  if (role && userRole !== role) {
    const home = ROLE_HOME[userRole] || "/";
    return <Navigate to={home} replace />;
  }

  return children;
}
