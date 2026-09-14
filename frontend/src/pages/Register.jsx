import React, { useState } from 'react';
import { useNavigate, Link } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState('donor');
  const [formData, setFormData] = useState({
    name: '',
    organization: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    registrationNumber: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await register({ ...formData, role });
    setLoading(false);
    if (role === 'donor') navigate('/donor/dashboard');
    else navigate('/ngo/dashboard');
  };

  return (
    <div className="page-container" style={{ maxWidth: '560px', margin: '2rem auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌱</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Create Your Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Join the automated zero food waste logistics ecosystem.
          </p>
        </div>

        {/* Role Toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            type="button"
            className={`btn ${role === 'donor' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setRole('donor')}
          >
            🍱 I Want to Donate Food
          </button>
          <button
            type="button"
            className={`btn ${role === 'ngo' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setRole('ngo')}
          >
            🚚 I Represent an NGO
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Contact Person Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Full Name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Organization / Business Name</label>
              <input
                type="text"
                name="organization"
                required
                value={formData.organization}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g. Bayview Bakery or Food Shelter"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                placeholder="contact@org.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="form-control"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Physical Location / Address</label>
            <input
              type="text"
              name="address"
              required
              value={formData.address}
              onChange={handleChange}
              className="form-control"
              placeholder="Street address, City, State"
            />
          </div>

          {role === 'ngo' && (
            <div className="form-group">
              <label className="form-label">501(c)(3) / Charity Registration Number</label>
              <input
                type="text"
                name="registrationNumber"
                required
                value={formData.registrationNumber}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g. 501c3-CA-99212"
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                NGOs are verified by administrators before claiming high-perishable donations.
              </span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="form-control"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
          >
            {loading ? 'Creating Account...' : `Register as ${role === 'donor' ? 'Food Donor' : 'Verified NGO'}`}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}
