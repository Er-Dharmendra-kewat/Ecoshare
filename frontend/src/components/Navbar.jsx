/**
 * Navbar — changes its links based on who is logged in.
 *
 * Uses Bootstrap 5 navbar classes. The <nav> collapses on mobile with the
 * standard data-bs-toggle / data-bs-target mechanism (no extra JS needed
 * because Bootstrap's JS is loaded via the CDN script in index.html).
 */
import { useState } from "react";
import { NavLink, Link, useNavigate } from "../context/RouterContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useNotifications } from "../context/NotificationContext.jsx";

export default function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const { notifications, unreadCount, connected, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      navigate("/login");
    }
  };

  // First letter of each word in the name, e.g. "Rahul Gupta" → "RG"
  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("")
    : "?";

  const badgeColor =
    role === "admin" ? "danger" : role === "ngo" ? "primary" : "success";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success shadow-sm">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand fw-bold fs-4" to="/">
          🌿 EcoShare AI
        </Link>

        {/* Mobile toggle button */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          {/* Left links — change by role */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
                to="/"
                end
              >
                Home
              </NavLink>
            </li>

            {/* Donor links */}
            {isAuthenticated && role === "donor" && (
              <>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/donor/dashboard"
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/donor/create"
                  >
                    + Donate
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/donor/my-donations"
                  >
                    My Donations
                  </NavLink>
                </li>
              </>
            )}

            {/* NGO links */}
            {isAuthenticated && role === "ngo" && (
              <>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/ngo/dashboard"
                  >
                    Dashboard
                  </NavLink>
                </li>
                {user?.verificationStatus === "approved" && (
                  <>
                    <li className="nav-item">
                      <NavLink
                        className={({ isActive }) =>
                          "nav-link" + (isActive ? " active" : "")
                        }
                        to="/ngo/available"
                      >
                        Browse
                      </NavLink>
                    </li>
                    <li className="nav-item">
                      <NavLink
                        className={({ isActive }) =>
                          "nav-link" + (isActive ? " active" : "")
                        }
                        to="/ngo/ai-chat"
                      >
                        AI Chat
                      </NavLink>
                    </li>
                    <li className="nav-item">
                      <NavLink
                        className={({ isActive }) =>
                          "nav-link" + (isActive ? " active" : "")
                        }
                        to="/ngo/pickups"
                      >
                        Pickups
                      </NavLink>
                    </li>
                  </>
                )}
              </>
            )}

            {/* Admin links */}
            {isAuthenticated && role === "admin" && (
              <>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/admin/dashboard"
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/admin/ngos"
                  >
                    Verify NGOs
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/admin/users"
                  >
                    Manage Users
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active" : "")
                    }
                    to="/admin/donations"
                  >
                    Donations
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          {/* Right side — login/register or avatar+logout */}
          <div className="d-flex align-items-center gap-2">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-light btn-sm text-success fw-bold">
                  Register
                </Link>
              </>
            ) : (
              <>
                <div className="position-relative">
                  <button
                    className="btn btn-outline-light btn-sm"
                    type="button"
                    aria-expanded={notificationsOpen}
                    aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                    onClick={() => {
                      setNotificationsOpen((open) => !open);
                      markAllRead();
                    }}
                  >
                    Alerts
                    {unreadCount > 0 && (
                      <span className="badge bg-danger ms-1">{unreadCount}</span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div
                      className="position-absolute end-0 mt-2 p-2 bg-white text-dark shadow rounded"
                      style={{ width: "min(340px, 85vw)", zIndex: 1050 }}
                      role="status"
                    >
                      <div className="d-flex justify-content-between align-items-center px-2">
                        <strong>Notifications</strong>
                        <span className="small text-muted">
                          {connected ? "Live" : "Offline"}
                        </span>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="small text-muted px-2 pt-2 mb-1">
                          Pickup and claim updates will appear here.
                        </p>
                      ) : (
                        notifications.map((notification) => (
                          <button
                            key={notification.id}
                            type="button"
                            className="btn btn-light text-start w-100 mt-2"
                            onClick={() => {
                              setNotificationsOpen(false);
                              if (notification.donationId) {
                                const base =
                                  role === "ngo" ? "/ngo/donations/" : "/donor/donations/";
                                navigate(`${base}${notification.donationId}`);
                              }
                            }}
                          >
                            <span className="d-block fw-semibold">{notification.title}</span>
                            <span className="small text-muted">{notification.message}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                {/* Avatar circle */}
                <span
                  className={`badge bg-${badgeColor} rounded-circle fs-6 p-2`}
                  title={`${user?.name} (${role})`}
                >
                  {initials}
                </span>
                <span className="text-white-50 small d-none d-md-inline">
                  {user?.name?.split(" ")[0]}
                </span>
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
          {logoutError && (
            <div className="position-absolute top-100 end-0 alert alert-warning py-2 mt-1">
              {logoutError}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
