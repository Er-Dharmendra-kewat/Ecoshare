import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import donationService from '../../services/donationService';
import ngoService from '../../services/ngoService';
import DonationCard from '../../components/DonationCard';

export default function NGODashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [availableDonations, setAvailableDonations] = useState([]);
  const [scheduledPickups, setScheduledPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      donationService.getAllDonations({ status: 'available' }),
      ngoService.getPickups(user?.id || 'user-ngo-1'),
    ]).then(([donations, pickups]) => {
      setAvailableDonations(donations);
      setScheduledPickups(pickups.filter((p) => p.status === 'scheduled'));
      setLoading(false);
    });
  }, [user]);

  const handleClaim = async (donationId) => {
    try {
      await donationService.claimDonation(donationId, user || { id: 'user-ngo-1', name: 'Green Earth Outreach' });
      // refresh
      const [updatedDonations, updatedPickups] = await Promise.all([
        donationService.getAllDonations({ status: 'available' }),
        ngoService.getPickups(user?.id || 'user-ngo-1'),
      ]);
      setAvailableDonations(updatedDonations);
      setScheduledPickups(updatedPickups.filter((p) => p.status === 'scheduled'));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">NGO Logistics Dashboard</h1>
          <p className="page-subtitle">
            Welcome, <strong>{user?.name || 'Marcus Vance'}</strong> ({user?.organization || 'Green Earth Outreach'}).
            <span className="badge badge-green" style={{ marginLeft: '0.5rem' }}>✓ Verified 501(c)(3)</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={() => navigate('/ngo/available')}
            className="btn btn-primary"
          >
            🔍 Browse Available Food ({availableDonations.length})
          </button>
          <button
            onClick={() => navigate('/ngo/ai-chat')}
            className="btn btn-secondary"
          >
            💬 AI Logistics Assistant
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid-4">
        <div className="stat-card">
          <span className="stat-value">{availableDonations.length}</span>
          <span className="stat-label">Available Surplus Items</span>
          <span className="stat-trend">Ready for instant claim</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{scheduledPickups.length}</span>
          <span className="stat-label">Pickups Scheduled Today</span>
          <span className="stat-trend">⚡ Active route dispatch</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">14,200</span>
          <span className="stat-label">Meals Distributed</span>
          <span className="stat-trend">Nourishing local families</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">99.2%</span>
          <span className="stat-label">Cold-Chain Adherence</span>
          <span className="stat-trend">✓ Health compliance rated</span>
        </div>
      </div>

      {/* Scheduled Pickups Section */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>🚚 Active Scheduled Pickups</h2>
          <Link to="/ngo/history" className="btn btn-secondary btn-sm">
            View All Pickups
          </Link>
        </div>

        {scheduledPickups.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No pickups scheduled right now. Claim a donation below to schedule one!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {scheduledPickups.map((pickup) => (
              <div
                key={pickup.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--bg-main)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{pickup.donationTitle}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Pickup from: <strong>{pickup.donorName}</strong> ({pickup.pickupAddress})
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.2rem' }}>
                    Est. Transit: {pickup.estimatedTravelTime} • Contact: {pickup.contactPerson} ({pickup.contactPhone})
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => navigate(`/ngo/pickup/${pickup.id}`)}
                    className="btn btn-primary btn-sm"
                  >
                    View Route & Collect →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Urgent Available Surplus Feed */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Surplus Food Ready For Pickup</h2>
          <Link to="/ngo/available" className="btn btn-secondary btn-sm">
            Explore All ({availableDonations.length})
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Finding nearby donations...</p>
        ) : availableDonations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No available surplus currently listed.</p>
          </div>
        ) : (
          <div className="grid-3">
            {availableDonations.slice(0, 3).map((item) => (
              <DonationCard key={item.id} donation={item} onClaim={handleClaim} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
