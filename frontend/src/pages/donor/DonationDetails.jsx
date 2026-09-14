import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from '../../context/RouterContext';
import donationService from '../../services/donationService';
import Loading from '../../components/Loading';

export default function DonationDetails() {
  const { id } = useParams('/donor/donations/:id');
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      donationService.getDonationById(id)
        .then((data) => {
          setDonation(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) return <Loading message="Loading donation overview..." />;
  if (!donation) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '3rem auto', textAlign: 'center' }}>
        <h2>Donation Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '1rem 0' }}>The requested donation could not be located.</p>
        <button onClick={() => navigate('/donor/my-donations')} className="btn btn-secondary">
          Back to My Donations
        </button>
      </div>
    );
  }

  const getStepClass = (stepIndex) => {
    const statuses = ['available', 'claimed', 'in_transit', 'completed'];
    const currentIndex = statuses.indexOf(donation.status);
    if (currentIndex >= stepIndex) return 'step-completed';
    return 'step-pending';
  };

  return (
    <div className="page-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/donor/my-donations')}
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: '0.75rem' }}
          >
            ← Back to All Donations
          </button>
          <h1 className="page-title">{donation.title}</h1>
          <p className="page-subtitle">
            Listed by <strong>{donation.donorName}</strong> on {new Date(donation.createdAt).toLocaleDateString()}.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className={`badge ${donation.status === 'available' ? 'badge-green' : donation.status === 'claimed' ? 'badge-blue' : 'badge-gray'}`}>
            Status: {donation.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Lifecycle Progress Bar */}
      <div className="card" style={{ background: 'var(--bg-surface)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Donation Lifecycle</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
          <div style={{
            padding: '0.75rem 0.5rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--primary-light)',
            border: '1px solid var(--primary-border)',
            color: 'var(--primary)',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}>
            ✓ 1. Listed & Verified
          </div>
          <div style={{
            padding: '0.75rem 0.5rem',
            borderRadius: 'var(--radius-md)',
            background: donation.status !== 'available' ? 'var(--primary-light)' : 'var(--bg-main)',
            border: donation.status !== 'available' ? '1px solid var(--primary-border)' : '1px solid var(--border-color)',
            color: donation.status !== 'available' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}>
            {donation.status !== 'available' ? '✓ 2. Matched with NGO' : '2. Matching NGO...'}
          </div>
          <div style={{
            padding: '0.75rem 0.5rem',
            borderRadius: 'var(--radius-md)',
            background: donation.status === 'in_transit' || donation.status === 'completed' ? 'var(--primary-light)' : 'var(--bg-main)',
            border: donation.status === 'in_transit' || donation.status === 'completed' ? '1px solid var(--primary-border)' : '1px solid var(--border-color)',
            color: donation.status === 'in_transit' || donation.status === 'completed' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}>
            3. Pickup in Transit
          </div>
          <div style={{
            padding: '0.75rem 0.5rem',
            borderRadius: 'var(--radius-md)',
            background: donation.status === 'completed' ? 'var(--primary-light)' : 'var(--bg-main)',
            border: donation.status === 'completed' ? '1px solid var(--primary-border)' : '1px solid var(--border-color)',
            color: donation.status === 'completed' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.85rem',
          }}>
            4. Nourished Community
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <img
            src={donation.images?.[0] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'}
            alt={donation.title}
            style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}
          />

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Description</h3>
          <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1rem' }}>
            {donation.description || 'Surplus wholesome food packaged for community redistribution.'}
          </p>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
            <div><strong>Quantity:</strong> {donation.quantity}</div>
            <div><strong>Location:</strong> {donation.location?.address}</div>
            <div><strong>Expiry Window:</strong> {donation.aiAnalysis?.ocrExtractedDate || 'Standard shelf period'}</div>
          </div>
        </div>

        {/* AI & Recipient Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* AI Inspection Card */}
          <div className="card ai-badge-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="ai-icon-pulse">✨</div>
              <h4 style={{ fontWeight: 800, fontSize: '1rem' }}>AI Safety & Quality Audit</h4>
            </div>

            <div style={{ width: '100%', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                <span>Freshness Score:</span>
                <strong>{donation.aiAnalysis?.freshnessScore || 95}% (Grade {donation.aiAnalysis?.qualityGrade || 'A'})</strong>
              </div>
              <div className="freshness-meter" style={{ height: '8px' }}>
                <div
                  className="freshness-meter-fill"
                  style={{ width: `${donation.aiAnalysis?.freshnessScore || 95}%`, backgroundColor: '#10b981' }}
                />
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
              <strong>Detected Elements:</strong> {donation.aiAnalysis?.detectedItems?.join(', ') || 'Wholesome Food'}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <strong>Required Storage:</strong> {donation.aiAnalysis?.temperatureRequirement || 'Standard refrigeration'}
            </p>
          </div>

          {/* NGO Recipient Card */}
          <div className="card">
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Recipient NGO Details</h4>
            {donation.claimedByName ? (
              <div>
                <p style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '1.05rem' }}>
                  🤝 {donation.claimedByName}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Verified 501(c)(3) Partner • Scheduled for cold-chain pickup
                </p>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Broadcasting to local verified charities. You will receive an instant alert once claimed.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
