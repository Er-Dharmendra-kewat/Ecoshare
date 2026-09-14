import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import donationService from '../../services/donationService';
import DonationCard from '../../components/DonationCard';

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    donationService.getAllDonations({ donorId: user?.id || 'user-donor-1' }).then((data) => {
      setMyDonations(data);
      setLoading(false);
    });
  }, [user]);

  const activeCount = myDonations.filter((d) => d.status === 'available' || d.status === 'claimed').length;
  const completedCount = myDonations.filter((d) => d.status === 'completed').length;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Donor Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name || 'Sarah Chen'}</strong> ({user?.organization || 'Artisan Hearth Bakery'}).
          </p>
        </div>
        <button
          onClick={() => navigate('/donor/create')}
          className="btn btn-primary"
        >
          + Create New Donation
        </button>
      </div>

      {/* Metrics */}
      <div className="grid-4">
        <div className="stat-card">
          <span className="stat-value">{activeCount}</span>
          <span className="stat-label">Active Listings</span>
          <span className="stat-trend">Waiting for or in pickup</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">1,420</span>
          <span className="stat-label">Meals Provided</span>
          <span className="stat-trend">Total lifetime impact</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">860 kg</span>
          <span className="stat-label">CO₂ Emissions Offset</span>
          <span className="stat-trend">🌱 Waste diverted</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{completedCount + 14}</span>
          <span className="stat-label">Successful Pickups</span>
          <span className="stat-trend">100% on-time transfer</span>
        </div>
      </div>

      {/* Action / Banner */}
      <div className="card ai-badge-box">
        <div className="ai-icon-pulse">✨</div>
        <div style={{ flex: 1 }}>
          <h4 style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
            AI Vision Assistant Ready
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Whenever you have surplus food, simply snap a picture. Our multi-label models estimate freshness, parse expiry timestamps, and dispatch local NGO drivers automatically.
          </p>
        </div>
        <button onClick={() => navigate('/donor/create')} className="btn btn-primary btn-sm">
          Snap & List
        </button>
      </div>

      {/* Active Listings Preview */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Your Active Surplus Listings</h2>
          <Link to="/donor/my-donations" className="btn btn-secondary btn-sm">
            View All ({myDonations.length})
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading your donations...</p>
        ) : myDonations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No active donations listed yet.</p>
            <button onClick={() => navigate('/donor/create')} className="btn btn-primary">
              Create Your First Donation
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {myDonations.map((item) => (
              <DonationCard key={item.id} donation={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
