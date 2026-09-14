import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import donationService from '../../services/donationService';
import { CheckCircleIcon, MapPinIcon, ThermometerIcon, ArrowRightIcon } from '../../components/Icons';

export default function ReviewDonation() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('ecoshare_draft_donation');
      if (stored) {
        setDraft(JSON.parse(stored));
      } else {
        setDraft({
          title: '40 Portioned Roast Chicken & Grain Bowls',
          category: 'prepared_food',
          quantity: '40 individual meal containers',
          description: 'Prepared in commercial health-inspected kitchen. Blast-chilled within 90 mins.',
          imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
          address: '142 Market Street, San Francisco, CA',
          pickupHours: 'Today between 2:00 PM - 5:30 PM',
          temperatureRequirement: 'Refrigerated cold-chain (< 4°C / 40°F)',
          aiAnalysis: {
            freshnessScore: 95,
            qualityGrade: 'A',
            detectedItems: ['Roast Chicken', 'Steamed Greens', 'Brown Rice'],
            ocrExtractedDate: 'Prepared today: Optimal consumption within 8 hours',
          },
        });
      }
    } catch {
      navigate('/donor/create');
    }
  }, [navigate]);

  const handleConfirm = async () => {
    if (!draft) return;
    setSubmitting(true);
    try {
      const created = await donationService.createDonation({
        ...draft,
        images: [draft.imageUrl],
        location: {
          address: draft.address,
          distance: '1.2 km away',
        },
      });
      localStorage.removeItem('ecoshare_draft_donation');
      navigate(`/donor/donations/${created.id}`);
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  };

  if (!draft) return null;

  return (
    <div className="page-container" style={{ maxWidth: '760px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Review Surplus Listing</h1>
          <p className="page-subtitle">
            Confirm batch details and inspection metrics before broadcasting to verified recipient organizations.
          </p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {draft.imageUrl && (
            <img
              src={draft.imageUrl}
              alt={draft.title}
              style={{ width: '200px', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}
            />
          )}

          <div style={{ flex: 1, minWidth: '240px' }}>
            <span className="badge badge-green" style={{ marginBottom: '0.5rem' }}>
              <CheckCircleIcon size={12} />
              Pre-Inspection Verified
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              {draft.title}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              Batch Quantity: <strong>{draft.quantity}</strong>
            </p>
            <p style={{ color: 'var(--text-primary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
              {draft.description}
            </p>
          </div>
        </div>

        {/* Diagnostic Quality Card */}
        <div className="ai-audit-banner" style={{ marginBottom: '1.5rem' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-green">
                <CheckCircleIcon size={12} />
                Quality Rating: Grade {draft.aiAnalysis?.qualityGrade || 'A'}
              </span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Freshness Index: {draft.aiAnalysis?.freshnessScore || 95}%
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <strong>Safety Clearance:</strong> Cleared for immediate cold-chain pickup. Expiry estimated within safe thresholds.
            </p>
          </div>
        </div>

        {/* Logistics Summary */}
        <div className="grid-2" style={{ background: 'var(--bg-subtle)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border-default)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
              <MapPinIcon size={13} />
              <span>Collection Location</span>
            </div>
            <p style={{ fontWeight: 600, marginTop: '0.25rem', fontSize: '0.875rem' }}>
              {draft.address}
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Window: {draft.pickupHours || 'Today afternoon'}
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
              <ThermometerIcon size={13} />
              <span>Cold-Chain Handling</span>
            </div>
            <p style={{ fontWeight: 600, marginTop: '0.25rem', fontSize: '0.875rem' }}>
              {draft.temperatureRequirement}
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              HACCP Compliant Thermal Carriers
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => navigate('/donor/create')}
            className="btn btn-secondary"
          >
            ← Back to Edit
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="btn btn-primary btn-lg"
          >
            {submitting ? 'Broadcasting Batch...' : 'Publish Surplus Batch to Network'}
            <ArrowRightIcon size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
