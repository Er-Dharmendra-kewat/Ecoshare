import React from 'react';
import { useNavigate } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { MapPinIcon, ClockIcon, PackageIcon, ThermometerIcon } from './Icons';

export default function DonationCard({ donation, onClaim }) {
  const navigate = useNavigate();
  const { role } = useAuth();

  if (!donation) return null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'available':
        return (
          <span className="badge badge-green">
            <span className="badge-dot" /> Available
          </span>
        );
      case 'claimed':
        return (
          <span className="badge badge-blue">
            <span className="badge-dot" /> Claimed
          </span>
        );
      case 'in_transit':
        return (
          <span className="badge badge-amber">
            <span className="badge-dot" /> In Transit
          </span>
        );
      case 'completed':
        return (
          <span className="badge badge-gray">
            <span className="badge-dot" /> Completed
          </span>
        );
      default:
        return <span className="badge badge-gray">{status}</span>;
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'prepared_food': return 'Prepared Meals';
      case 'fresh_produce': return 'Fresh Produce';
      case 'bakery': return 'Bakery';
      case 'packaged_groceries': return 'Pantry Goods';
      default: return 'Food Items';
    }
  };

  const freshness = donation.aiAnalysis?.freshnessScore || 92;

  const handleCardClick = () => {
    if (role === 'ngo') {
      navigate(`/ngo/donations/${donation.id}`);
    } else {
      navigate(`/donor/donations/${donation.id}`);
    }
  };

  return (
    <div className="donation-card">
      <div className="donation-card-media">
        <img
          src={donation.images?.[0] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'}
          alt={donation.title}
          className="donation-card-image"
          loading="lazy"
        />
        <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
          {getStatusBadge(donation.status)}
        </div>
        <div style={{ position: 'absolute', bottom: '8px', left: '8px' }}>
          <span style={{
            background: 'rgba(9, 9, 11, 0.75)',
            color: '#f4f4f5',
            padding: '0.15rem 0.5rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.7rem',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}>
            {getCategoryLabel(donation.category)}
          </span>
        </div>
      </div>

      <div className="donation-card-body">
        <div className="donation-card-header">
          <h3 className="donation-title" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
            {donation.title}
          </h3>
        </div>

        <div className="donation-meta">
          <div className="donation-meta-item" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            <PackageIcon size={14} />
            <span>{donation.quantity}</span>
          </div>
          <div className="donation-meta-item">
            <MapPinIcon size={14} />
            <span>{donation.location?.address} • {donation.location?.distance || 'Nearby'}</span>
          </div>
          <div className="donation-meta-item">
            <ClockIcon size={14} />
            <span>{donation.aiAnalysis?.ocrExtractedDate || `Best within ${donation.expiryHours || 12}h`}</span>
          </div>
        </div>

        {/* AI Quality Rating Row */}
        <div className="donation-quality-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ThermometerIcon size={13} className="text-secondary" />
            <span style={{ color: 'var(--text-secondary)' }}>Quality Audit:</span>
          </div>
          <span style={{ fontWeight: 600, color: 'var(--emerald-600)' }}>
            {freshness}% ({donation.aiAnalysis?.qualityGrade || 'Grade A'})
          </span>
        </div>

        <div className="donation-card-footer">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            From {donation.donorName}
          </span>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {role === 'ngo' && donation.status === 'available' ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onClaim) onClaim(donation.id);
                  else navigate(`/ngo/donations/${donation.id}`);
                }}
                className="btn btn-primary btn-sm"
              >
                Claim Item
              </button>
            ) : (
              <button
                onClick={handleCardClick}
                className="btn btn-secondary btn-sm"
              >
                View
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
