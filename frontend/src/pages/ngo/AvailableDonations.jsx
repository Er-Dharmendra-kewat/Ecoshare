import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import donationService from '../../services/donationService';
import DonationCard from '../../components/DonationCard';

export default function AvailableDonations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDonations = () => {
    setLoading(true);
    donationService.getAllDonations({ status: 'available', category, search }).then((data) => {
      setDonations(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchDonations();
  }, [category, search]);

  const handleClaim = async (donationId) => {
    try {
      const res = await donationService.claimDonation(
        donationId,
        user || { id: 'user-ngo-1', name: 'Marcus Vance', organization: 'Green Earth Outreach' }
      );
      setClaimSuccess(res.pickup);
      fetchDonations();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Available Surplus Food</h1>
          <p className="page-subtitle">
            Browse high-quality food surplus verified by AI vision quality and safety audits.
          </p>
        </div>
      </div>

      {/* Claim Success Banner */}
      {claimSuccess && (
        <div className="card ai-badge-box" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
          <div style={{ fontSize: '1.5rem' }}>🎉</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ color: '#065f46', fontWeight: 800 }}>Donation Successfully Claimed!</h4>
            <p style={{ fontSize: '0.9rem', color: '#047857' }}>
              Pickup scheduled with <strong>{claimSuccess.donorName}</strong>. Cold-chain route prepared.
            </p>
          </div>
          <button
            onClick={() => navigate(`/ngo/pickup/${claimSuccess.id}`)}
            className="btn btn-primary btn-sm"
          >
            View Route & Directions →
          </button>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="filters-bar">
        <div className="filters-group">
          <button
            className={`tab-button ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All Categories
          </button>
          <button
            className={`tab-button ${category === 'prepared_food' ? 'active' : ''}`}
            onClick={() => setCategory('prepared_food')}
          >
            🍱 Prepared Meals
          </button>
          <button
            className={`tab-button ${category === 'fresh_produce' ? 'active' : ''}`}
            onClick={() => setCategory('fresh_produce')}
          >
            🥬 Fresh Produce
          </button>
          <button
            className={`tab-button ${category === 'bakery' ? 'active' : ''}`}
            onClick={() => setCategory('bakery')}
          >
            🥖 Bakery
          </button>
          <button
            className={`tab-button ${category === 'packaged_groceries' ? 'active' : ''}`}
            onClick={() => setCategory('packaged_groceries')}
          >
            🥫 Packaged
          </button>
        </div>

        <div style={{ minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search items, ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control"
            style={{ padding: '0.45rem 0.8rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* Grid of Donations */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Scanning food redistribution feed...</p>
      ) : donations.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '1rem' }}>
            No surplus donations currently available in this category.
          </p>
          <button onClick={() => setCategory('all')} className="btn btn-secondary">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {donations.map((donation) => (
            <DonationCard key={donation.id} donation={donation} onClaim={handleClaim} />
          ))}
        </div>
      )}
    </div>
  );
}
