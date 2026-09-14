import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import ngoService from '../../services/ngoService';

export default function PickupHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pickups, setPickups] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ngoService.getPickups(user?.id || 'user-ngo-1').then((data) => {
      setPickups(data);
      setLoading(false);
    });
  }, [user]);

  const filtered = pickups.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pickup Logs & History</h1>
          <p className="page-subtitle">
            Track ongoing cold-chain pickups, donor handoffs, and distribution logs.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="tabs" style={{ borderBottom: 'none' }}>
          <button
            className={`tab-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Pickups ({pickups.length})
          </button>
          <button
            className={`tab-button ${filter === 'scheduled' ? 'active' : ''}`}
            onClick={() => setFilter('scheduled')}
          >
            Scheduled ({pickups.filter((p) => p.status === 'scheduled').length})
          </button>
          <button
            className={`tab-button ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed ({pickups.filter((p) => p.status === 'completed').length})
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading pickup records...</p>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No pickup records found.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Donor Partner</th>
                <th>Pickup Location</th>
                <th>Scheduled Window</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((pickup) => (
                <tr key={pickup.id}>
                  <td>
                    <strong>{pickup.donationTitle}</strong>
                  </td>
                  <td>{pickup.donorName}</td>
                  <td style={{ maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {pickup.pickupAddress}
                  </td>
                  <td>{new Date(pickup.scheduledTime).toLocaleDateString()} {new Date(pickup.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>
                    <span className={`badge ${pickup.status === 'completed' ? 'badge-green' : 'badge-amber'}`}>
                      {pickup.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => navigate(`/ngo/pickup/${pickup.id}`)}
                      className="btn btn-secondary btn-sm"
                    >
                      View Route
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
