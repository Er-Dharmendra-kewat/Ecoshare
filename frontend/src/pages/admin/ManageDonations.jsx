import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import donationService from '../../services/donationService';

export default function ManageDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    donationService.getAllDonations().then((data) => {
      setDonations(data);
      setLoading(false);
    });
  }, []);

  const filtered = donations.filter((d) => {
    const matchesStatus = filterStatus === 'all' || d.status === filterStatus;
    const matchesSearch =
      !search ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.donorName?.toLowerCase().includes(search.toLowerCase()) ||
      d.category?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: '0.75rem' }}
          >
            ← Back to Admin Overview
          </button>
          <h1 className="page-title">Global Food Donations Audit</h1>
          <p className="page-subtitle">
            Inspect platform-wide food listings, AI verification scores, and redistribution statuses.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="tabs" style={{ borderBottom: 'none' }}>
          <button
            className={`tab-button ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All Items ({donations.length})
          </button>
          <button
            className={`tab-button ${filterStatus === 'available' ? 'active' : ''}`}
            onClick={() => setFilterStatus('available')}
          >
            Available ({donations.filter((d) => d.status === 'available').length})
          </button>
          <button
            className={`tab-button ${filterStatus === 'claimed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('claimed')}
          >
            Claimed ({donations.filter((d) => d.status === 'claimed').length})
          </button>
          <button
            className={`tab-button ${filterStatus === 'completed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('completed')}
          >
            Completed ({donations.filter((d) => d.status === 'completed').length})
          </button>
        </div>

        <div style={{ minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search items, donors, or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control"
            style={{ padding: '0.45rem 0.8rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Auditing platform records...</p>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No donation items found matching filters.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Donor Partner</th>
                <th>Quantity</th>
                <th>AI Quality</th>
                <th>Status</th>
                <th>Claimed NGO</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.title}</strong>
                  </td>
                  <td>
                    <span className="badge badge-gray">{item.category}</span>
                  </td>
                  <td>{item.donorName}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {item.aiAnalysis?.freshnessScore || 92}% ({item.aiAnalysis?.qualityGrade || 'A'})
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${item.status === 'available' ? 'badge-green' : item.status === 'claimed' ? 'badge-blue' : 'badge-gray'}`}>
                      {item.status.toUpperCase()}
                    </span>
                  </td>
                  <td>{item.claimedByName || '—'}</td>
                  <td>
                    <button
                      onClick={() => navigate(`/donor/donations/${item.id}`)}
                      className="btn btn-secondary btn-sm"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
