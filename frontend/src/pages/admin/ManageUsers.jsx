import React, { useState } from 'react';
import { useNavigate } from '../../context/RouterContext';

const INITIAL_USERS = [
  { id: 'u1', name: 'Sarah Chen', email: 'sarah@artisanhearth.com', role: 'donor', organization: 'Artisan Hearth Bakery', status: 'active', joined: '2025-11-04' },
  { id: 'u2', name: 'Marcus Vance', email: 'marcus@greenearthoutreach.org', role: 'ngo', organization: 'Green Earth Outreach', status: 'active', joined: '2025-10-12' },
  { id: 'u3', name: 'Elena Rostova', email: 'elena@hopeharvest.org', role: 'ngo', organization: 'Hope & Harvest', status: 'pending', joined: '2026-09-08' },
  { id: 'u4', name: 'Chef Marco', email: 'marco@baybistro.com', role: 'donor', organization: 'Bay Bistro & Grill', status: 'active', joined: '2026-01-15' },
  { id: 'u5', name: 'Alex Mercer', email: 'admin@ecoshare.ai', role: 'admin', organization: 'EcoShare Operations', status: 'active', joined: '2025-08-01' },
];

export default function ManageUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState(INITIAL_USERS);
  const [filterRole, setFilterRole] = useState('all');
  const [search, setSearch] = useState('');

  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u))
    );
  };

  const filtered = users.filter((u) => {
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    const matchesSearch =
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.organization.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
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
          <h1 className="page-title">Manage Users & Partners</h1>
          <p className="page-subtitle">
            Search, moderate, and manage access rights for food donors and recipient charities.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="tabs" style={{ borderBottom: 'none' }}>
          <button
            className={`tab-button ${filterRole === 'all' ? 'active' : ''}`}
            onClick={() => setFilterRole('all')}
          >
            All Users ({users.length})
          </button>
          <button
            className={`tab-button ${filterRole === 'donor' ? 'active' : ''}`}
            onClick={() => setFilterRole('donor')}
          >
            Donors ({users.filter((u) => u.role === 'donor').length})
          </button>
          <button
            className={`tab-button ${filterRole === 'ngo' ? 'active' : ''}`}
            onClick={() => setFilterRole('ngo')}
          >
            NGOs ({users.filter((u) => u.role === 'ngo').length})
          </button>
        </div>

        <div style={{ minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search by name, org, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control"
            style={{ padding: '0.45rem 0.8rem', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name & Contact</th>
              <th>Organization</th>
              <th>Platform Role</th>
              <th>Member Since</th>
              <th>Account Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                </td>
                <td>{user.organization}</td>
                <td>
                  <span className={`badge ${user.role === 'admin' ? 'badge-amber' : user.role === 'ngo' ? 'badge-blue' : 'badge-green'}`}>
                    {user.role.toUpperCase()}
                  </span>
                </td>
                <td>{user.joined}</td>
                <td>
                  <span className={`badge ${user.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                    {user.status.toUpperCase()}
                  </span>
                </td>
                <td>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => toggleStatus(user.id)}
                      className={`btn btn-sm ${user.status === 'active' ? 'btn-secondary' : 'btn-primary'}`}
                    >
                      {user.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
