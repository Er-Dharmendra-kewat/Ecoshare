import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import donationService from '../../services/donationService';
import DonationCard from '../../components/DonationCard';

export default function MyDonations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    donationService.getAllDonations({ donorId: user?.id || 'user-donor-1' }).then((data) => {
      setDonations(data);
      setLoading(false);
    });
  }, [user]);

  const filtered = donations.filter((item) => {
    const matchesTab = activeTab === 'all' || item.status === activeTab;
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Donations History</h1>
          <p className="page-subtitle">
            Track active listings, claimed distributions, and completed pickups.
          </p>
        </div>
        <button
          onClick={() => navigate('/donor/create')}
          className="btn btn-primary"
        >
          + New Donation
        </button>
      </div>

      {/* Filters and Tabs */}
      <div className="filters-bar">
        <div className="tabs" style={{ borderBottom: 'none' }}>
          <button
            className={`tab-button ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All ({donations.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            Available ({donations.filter((d) => d.status === 'available').length})
          </button>
          <button
            className={`tab-button ${activeTab === 'claimed' ? 'active' : ''}`}
            onClick={() => setActiveTab('claimed')}
          >
            Claimed ({donations.filter((d) => d.status === 'claimed').length})
          </button>
          <button
            className={`tab-button ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed ({donations.filter((d) => d.status === 'completed').length})
          </button>
        </div>

        <div style={{ minWidth: '220px' }}>
          <input
            type="text"
            placeholder="Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control"
            style={{ padding: '0.45rem 0.8rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading your donations...</p>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            No donations found matching criteria.
          </p>
          <button onClick={() => navigate('/donor/create')} className="btn btn-primary">
            Create a Donation
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((donation) => (
            <DonationCard key={donation.id} donation={donation} />
          ))}
        </div>
      )}
    </div>
  );
}
