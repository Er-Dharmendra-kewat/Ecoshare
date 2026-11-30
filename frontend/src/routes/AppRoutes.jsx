/**
 * App Routes — now uses react-router-dom Routes/Route with ProtectedRoute.
 */
import { Routes, Route, Navigate } from "../context/RouterContext.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

// Public pages
import Home from "../pages/Home.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import ForgotPassword from "../pages/ForgotPassword.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";

// Donor pages
import DonorDashboard from "../pages/donor/DonorDashboard.jsx";
import MyDonations from "../pages/donor/MyDonations.jsx";
import CreateDonation from "../pages/donor/CreateDonation.jsx";
import EditDonation from "../pages/donor/EditDonation.jsx";
import ReviewDonation from "../pages/donor/ReviewDonation.jsx";
import DonorDonationDetails from "../pages/donor/DonationDetails.jsx";

// NGO pages
import NGODashboard from "../pages/ngo/NGODashboard.jsx";
import AvailableDonations from "../pages/ngo/AvailableDonations.jsx";
import NGODonationDetails from "../pages/ngo/DonationDetails.jsx";
import AIChat from "../pages/ngo/AIChat.jsx";
import PickupHistory from "../pages/ngo/PickupHistory.jsx";
import PickupDetails from "../pages/ngo/PickupDetails.jsx";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import VerifyNGOs from "../pages/admin/VerifyNGOs.jsx";
import ManageUsers from "../pages/admin/ManageUsers.jsx";
import ManageDonations from "../pages/admin/ManageDonations.jsx";

// 404
function NotFound() {
  return (
    <div className="container text-center py-5">
      <div className="display-4 mb-3">🍂</div>
      <h2 className="fw-bold">404 — Page Not Found</h2>
      <p className="text-muted">That page doesn't exist on EcoShare AI.</p>
      <a href="/" className="btn btn-success mt-2">
        Go Home
      </a>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* ── Public ───────────────────────────────────────────── */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* ── Donor (authenticated + role=donor) ───────────────── */}
      <Route
        path="/donor/dashboard"
        element={
          <ProtectedRoute role="donor">
            <DonorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/my-donations"
        element={
          <ProtectedRoute role="donor">
            <MyDonations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/create"
        element={
          <ProtectedRoute role="donor">
            <CreateDonation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/review"
        element={
          <ProtectedRoute role="donor">
            <ReviewDonation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/donations/:id"
        element={
          <ProtectedRoute role="donor">
            <DonorDonationDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/donations/:id/edit"
        element={
          <ProtectedRoute role="donor">
            <EditDonation />
          </ProtectedRoute>
        }
      />

      {/* ── NGO (authenticated + role=ngo) ───────────────────── */}
      <Route
        path="/ngo/dashboard"
        element={
          <ProtectedRoute role="ngo">
            <NGODashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/available"
        element={
          <ProtectedRoute role="ngo">
            <AvailableDonations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/donations/:id"
        element={
          <ProtectedRoute role="ngo">
            <NGODonationDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/ai-chat"
        element={
          <ProtectedRoute role="ngo">
            <AIChat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/pickups"
        element={
          <ProtectedRoute role="ngo">
            <PickupHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngo/pickup/:id"
        element={
          <ProtectedRoute role="ngo">
            <PickupDetails />
          </ProtectedRoute>
        }
      />

      {/* ── Admin (authenticated + role=admin) ───────────────── */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ngos"
        element={
          <ProtectedRoute role="admin">
            <VerifyNGOs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute role="admin">
            <ManageUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/donations"
        element={
          <ProtectedRoute role="admin">
            <ManageDonations />
          </ProtectedRoute>
        }
      />

      {/* Convenience redirects for short URLs */}
      <Route path="/donor" element={<Navigate to="/donor/dashboard" replace />} />
      <Route path="/ngo" element={<Navigate to="/ngo/dashboard" replace />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

      {/* 404 catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
