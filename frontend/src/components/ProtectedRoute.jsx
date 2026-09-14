import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from '../context/RouterContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, role, switchDemoRole } = useAuth();
  const navigate = useNavigate();

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const suggestedRole = allowedRoles[0];

    return (
      <div className="card" style={{ maxWidth: '540px', margin: '4rem auto', textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Role Access Required</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          This page is reserved for <strong>{allowedRoles.join(' / ').toUpperCase()}</strong> users.
          Your active demo role is currently <strong>{role.toUpperCase()}</strong>.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button
            onClick={() => switchDemoRole(suggestedRole)}
            className="btn btn-primary"
          >
            Switch to {suggestedRole.toUpperCase()} Demo
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return children;
}
