import React, { useState } from 'react';
import { useNavigate, Link } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { DEMO_USERS } from '../services/mockData';

export default function Login() {
  const navigate = useNavigate();
  const { login, switchDemoRole } = useAuth();

  const [role, setRole] = useState('donor');
  const [email, setEmail] = useState('sarah@artisanhearth.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await login({ email, password, role });
    setLoading(false);
    if (role === 'donor') navigate('/donor/dashboard');
    else if (role === 'ngo') navigate('/ngo/dashboard');
    else navigate('/admin/dashboard');
  };

  const handleQuickLogin = (demoRole) => {
    switchDemoRole(demoRole);
    if (demoRole === 'donor') navigate('/donor/dashboard');
    else if (demoRole === 'ngo') navigate('/ngo/dashboard');
    else navigate('/admin/dashboard');
  };

  return (
    <div className="page-container" style={{ maxWidth: '480px', margin: '2rem auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌱</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Log in to manage surplus donations, coordinate pickups, or view impact.
          </p>
        </div>

        {/* Quick 1-Click Demo Login */}
        <div style={{
          background: 'var(--primary-light)',
          border: '1px solid var(--primary-border)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          marginBottom: '1.5rem',
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>
            ⚡ Instant 1-Click Demo Logins:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('donor')}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.75rem' }}
            >
              Donor
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('ngo')}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.75rem' }}
            >
              NGO
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.75rem' }}
            >
              Admin
            </button>
          </div>
        </div>

        {/* Standard Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">I am logging in as:</label>
            <div className="tabs" style={{ borderBottom: 'none' }}>
              <button
                type="button"
                className={`tab-button ${role === 'donor' ? 'active' : ''}`}
                onClick={() => {
                  setRole('donor');
                  setEmail(DEMO_USERS.donor.email);
                }}
              >
                Food Donor
              </button>
              <button
                type="button"
                className={`tab-button ${role === 'ngo' ? 'active' : ''}`}
                onClick={() => {
                  setRole('ngo');
                  setEmail(DEMO_USERS.ngo.email);
                }}
              >
                NGO / Charity
              </button>
              <button
                type="button"
                className={`tab-button ${role === 'admin' ? 'active' : ''}`}
                onClick={() => {
                  setRole('admin');
                  setEmail(DEMO_USERS.admin.email);
                }}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
              placeholder="you@organization.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {loading ? 'Signing in...' : `Sign in as ${role.toUpperCase()}`}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Don't have an account yet?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
