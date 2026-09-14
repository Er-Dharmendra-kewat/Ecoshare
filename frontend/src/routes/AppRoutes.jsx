import React from 'react';
import { useLocation, matchPath, Link } from '../context/RouterContext';
import ProtectedRoute from '../components/ProtectedRoute';

// Public Pages
import Home from '../pages/Home';
import About from '../pages/About';
import Login from '../pages/Login';
import Register from '../pages/Register';

// Donor Pages
import DonorDashboard from '../pages/donor/DonorDashboard';
import CreateDonation from '../pages/donor/CreateDonation';
import ReviewDonation from '../pages/donor/ReviewDonation';
import MyDonations from '../pages/donor/MyDonations';
import DonorDonationDetails from '../pages/donor/DonationDetails';

// NGO Pages
import NGODashboard from '../pages/ngo/NGODashboard';
import AvailableDonations from '../pages/ngo/AvailableDonations';
import NGODonationDetails from '../pages/ngo/DonationDetails';
import AIChat from '../pages/ngo/AIChat';
import PickupDetails from '../pages/ngo/PickupDetails';
import PickupHistory from '../pages/ngo/PickupHistory';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import VerifyNGOs from '../pages/admin/VerifyNGOs';
import ManageDonations from '../pages/admin/ManageDonations';

const ROUTE_CONFIG = [
  // Public
  { pattern: '/', component: Home },
  { pattern: '/about', component: About },
  { pattern: '/login', component: Login },
  { pattern: '/register', component: Register },

  // Donor (Protected)
  { pattern: '/donor/dashboard', component: DonorDashboard, roles: ['donor'] },
  { pattern: '/donor/create', component: CreateDonation, roles: ['donor'] },
  { pattern: '/donor/review', component: ReviewDonation, roles: ['donor'] },
  { pattern: '/donor/my-donations', component: MyDonations, roles: ['donor'] },
  { pattern: '/donor/donations/:id', component: DonorDonationDetails, roles: ['donor', 'admin'] },

  // NGO (Protected)
  { pattern: '/ngo/dashboard', component: NGODashboard, roles: ['ngo'] },
  { pattern: '/ngo/available', component: AvailableDonations }, // accessible to browse
  { pattern: '/ngo/donations/:id', component: NGODonationDetails },
  { pattern: '/ngo/ai-chat', component: AIChat, roles: ['ngo', 'donor', 'admin'] },
  { pattern: '/ngo/pickup/:id', component: PickupDetails, roles: ['ngo', 'admin'] },
  { pattern: '/ngo/history', component: PickupHistory, roles: ['ngo'] },

  // Admin (Protected)
  { pattern: '/admin/dashboard', component: AdminDashboard, roles: ['admin'] },
  { pattern: '/admin/users', component: ManageUsers, roles: ['admin'] },
  { pattern: '/admin/verify-ngos', component: VerifyNGOs, roles: ['admin'] },
  { pattern: '/admin/donations', component: ManageDonations, roles: ['admin'] },
];

export default function AppRoutes() {
  const { pathname } = useLocation();

  for (const route of ROUTE_CONFIG) {
    const match = matchPath(route.pattern, pathname);
    if (match) {
      const Component = route.component;
      if (route.roles && route.roles.length > 0) {
        return (
          <ProtectedRoute allowedRoles={route.roles}>
            <Component />
          </ProtectedRoute>
        );
      }
      return <Component />;
    }
  }

  // 404 Not Found Page
  return (
    <div className="card" style={{ maxWidth: '520px', margin: '4rem auto', textAlign: 'center', padding: '3rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍂</div>
      <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        The route <code>{pathname}</code> does not exist on this platform.
      </p>
      <Link to="/" className="btn btn-primary">
        Return to Home
      </Link>
    </div>
  );
}
