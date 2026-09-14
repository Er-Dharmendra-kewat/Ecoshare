import React from 'react';
import { Link, useNavigate } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { LeafIcon, PlusIcon, LogOutIcon } from './Icons';

export default function Navbar() {
  const { user, role, logout, switchDemoRole } = useAuth();
  const navigate = useNavigate();

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    switchDemoRole(selectedRole);
    if (selectedRole === 'donor') navigate('/donor/dashboard');
    else if (selectedRole === 'ngo') navigate('/ngo/dashboard');
    else if (selectedRole === 'admin') navigate('/admin/dashboard');
    else navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Brand Mark */}
        <Link to="/" className="brand-link">
          <div className="brand-logo-mark">
            <LeafIcon size={16} />
          </div>
          <span>EcoShare<span style={{ color: 'var(--emerald-600)' }}>.ai</span></span>
        </Link>

        {/* Navigation Links */}
        <nav>
          <ul className="nav-links">
            <Link to="/" className="nav-link">Home</Link>

            {role === 'donor' && (
              <>
                <Link to="/donor/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/donor/create" className="nav-link">
                  <PlusIcon size={14} />
                  New Donation
                </Link>
                <Link to="/donor/my-donations" className="nav-link">My Donations</Link>
                <Link to="/ngo/available" className="nav-link">Public Feed</Link>
              </>
            )}

            {role === 'ngo' && (
              <>
                <Link to="/ngo/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/ngo/available" className="nav-link">Available Food</Link>
                <Link to="/ngo/history" className="nav-link">Pickups</Link>
                <Link to="/ngo/ai-chat" className="nav-link">AI Dispatch</Link>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link to="/admin/dashboard" className="nav-link">Overview</Link>
                <Link to="/admin/verify-ngos" className="nav-link">Verification Queue</Link>
                <Link to="/admin/users" className="nav-link">Users</Link>
                <Link to="/admin/donations" className="nav-link">All Listings</Link>
              </>
            )}

            {role === 'guest' && (
              <>
                <Link to="/ngo/available" className="nav-link">Available Food</Link>
                <Link to="/about" className="nav-link">About</Link>
                <Link to="/login" className="nav-link">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            )}

            {role !== 'guest' && (
              <Link to="/about" className="nav-link">About</Link>
            )}
          </ul>
        </nav>

        {/* Right Actions: Persona Selector & Profile */}
        <div className="nav-actions">
          <div className="workspace-selector" title="Switch demo user profile">
            <span className="workspace-label">Persona:</span>
            <select
              value={role}
              onChange={handleRoleChange}
              className="workspace-select"
            >
              <option value="donor">Sarah Chen (Donor)</option>
              <option value="ngo">Marcus Vance (NGO)</option>
              <option value="admin">Alex Mercer (Admin)</option>
              <option value="guest">Public Guest</option>
            </select>
          </div>

          {user && (
            <div className="user-avatar-pill">
              <div className="user-avatar" title={user.name}>
                {getInitials(user.name)}
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="btn btn-outline btn-sm"
                title="Log out"
                style={{ padding: '0.35rem 0.6rem' }}
              >
                <LogOutIcon size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
