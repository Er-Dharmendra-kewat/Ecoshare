import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from '../../context/RouterContext';
import mockStore from '../../services/mockData';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(mockStore.getPlatformStats());
  const [pendingNGOs, setPendingNGOs] = useState([]);

  useEffect(() => {
    const ngos = mockStore.getNGOs();
    setPendingNGOs(ngos.filter((n) => !n.verified));
    setStats(mockStore.getPlatformStats());
  }, []);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Operations & Control</h1>
          <p className="page-subtitle">
            Global monitoring for donor safety, NGO accreditation, and cold-chain compliance.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => navigate('/admin/verify-ngos')} className="btn btn-primary">
            ✓ NGO Verification Queue ({pendingNGOs.length})
          </button>
          <button onClick={() => navigate('/admin/donations')} className="btn btn-secondary">
            Audit All Donations
          </button>
        </div>
      </div>

      {/* Verification Notice Banner */}
      {pendingNGOs.length > 0 && (
        <div className="card ai-badge-box" style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
          <span style={{ fontSize: '1.5rem' }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <h4 style={{ color: '#92400e', fontWeight: 800 }}>
              {pendingNGOs.length} NGO Verification Applications Pending Audit
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#78350f' }}>
              Pending verification for: {pendingNGOs.map((n) => n.name).join(', ')}. Review submitted 501(c)(3) tax credentials.
            </p>
          </div>
          <button
            onClick={() => navigate('/admin/verify-ngos')}
            className="btn btn-sm"
            style={{ background: '#d97706', color: '#fff' }}
          >
            Review Applications →
          </button>
        </div>
      )}

      {/* High Level Stats */}
      <div className="grid-4">
        <div className="stat-card">
          <span className="stat-value">{stats.totalDonations}</span>
          <span className="stat-label">Total Listings Tracked</span>
          <span className="stat-trend">100% AI scanned</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.verifiedNGOs}</span>
          <span className="stat-label">Accredited Non-Profits</span>
          <span className="stat-trend">✓ Health permit verified</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.mealsRescued.toLocaleString()}</span>
          <span className="stat-label">Total Meals Rescued</span>
          <span className="stat-trend">↑ 18.4% this quarter</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">0</span>
          <span className="stat-label">Safety Incidents Flagged</span>
          <span className="stat-trend" style={{ color: 'var(--primary)' }}>✓ Zero breaches</span>
        </div>
      </div>

      {/* Management Navigation Cards */}
      <div className="grid-3">
        <div className="card card-interactive" onClick={() => navigate('/admin/verify-ngos')}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏛️</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Verify NGO Partners
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Review legal documentation, tax exempt status, and sanitary refrigeration capacity before approving NGOs.
          </p>
          <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
            Review Queue ({pendingNGOs.length} pending) →
          </span>
        </div>

        <div className="card card-interactive" onClick={() => navigate('/admin/donations')}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Platform Food Audit
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Audit all live and completed surplus food postings, AI safety grades, and dispute logs across all regions.
          </p>
          <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
            Manage Donations →
          </span>
        </div>

        <div className="card card-interactive" onClick={() => navigate('/admin/users')}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            User & Partner Registry
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Inspect registered donors, catering accounts, NGO dispatchers, and assign platform roles or suspensions.
          </p>
          <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
            Manage Users →
          </span>
        </div>
      </div>
    </div>
  );
}
