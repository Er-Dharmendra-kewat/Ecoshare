import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import donationService from '../../services/donationService';
import Loading from '../../components/Loading';

export default function NGODonationDetails() {
  const { id } = useParams('/ngo/donations/:id');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [donation, setDonation] = useState(null);
  const [claiming, setClaiming] = useState(false);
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

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const res = await donationService.claimDonation(
        donation.id,
        user || { id: 'user-ngo-1', name: 'Marcus Vance', organization: 'Green Earth Outreach' }
      );
      navigate(`/ngo/pickup/${res.pickup.id}`);
    } catch (err) {
      console.error(err);
      setClaiming(false);
    }
  };

  if (loading) return <Loading message="Loading donation specifications..." />;
  if (!donation) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '3rem auto', textAlign: 'center' }}>
        <h2>Donation Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '1rem 0' }}>The requested donation could not be located.</p>
        <button onClick={() => navigate('/ngo/available')} className="btn btn-secondary">
          Back to Available Donations
        </button>
      </div>
    );
  }

  const freshness = donation.aiAnalysis?.freshnessScore || 92;

  return (
    <div className="page-container" style={{ maxWidth: '920px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/ngo/available')}
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: '0.75rem' }}
          >
            ← Back to Food Feed
          </button>
          <h1 className="page-title">{donation.title}</h1>
          <p className="page-subtitle">
            Donated by <strong>{donation.donorName}</strong> • {donation.location?.distance || 'Nearby'}.
          </p>
        </div>
        <div>
          <span className={`badge ${donation.status === 'available' ? 'badge-green' : 'badge-blue'}`}>
            Status: {donation.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <img
            src={donation.images?.[0] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'}
            alt={donation.title}
            style={{ width: '100%', height: '260px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}
          />

          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Donation Overview</h3>
          <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            {donation.description || 'Surplus wholesome food packaged for prompt community redistribution.'}
          </p>

          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
            <div><strong>📦 Total Quantity:</strong> {donation.quantity}</div>
            <div><strong>📍 Address:</strong> {donation.location?.address}</div>
            <div><strong>⏳ Urgency:</strong> {donation.aiAnalysis?.ocrExtractedDate || 'Pick up today'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* AI Inspection Card */}
          <div className="card ai-badge-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="ai-icon-pulse">✨</div>
              <h4 style={{ fontWeight: 800, fontSize: '1rem' }}>AI Quality & Safety Certificate</h4>
            </div>

            <div style={{ width: '100%', marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span>Freshness Confidence:</span>
                <strong>{freshness}% ({donation.aiAnalysis?.qualityGrade || 'A'})</strong>
              </div>
              <div className="freshness-meter" style={{ height: '8px' }}>
                <div
                  className="freshness-meter-fill"
                  style={{ width: `${freshness}%`, backgroundColor: '#10b981' }}
                />
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
              <strong>Visual Ingredients Detected:</strong> {donation.aiAnalysis?.detectedItems?.join(', ') || 'Wholesome Food'}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
              <strong>Thermal Requirement:</strong> {donation.aiAnalysis?.temperatureRequirement || 'Keep refrigerated'}
            </p>
          </div>

          {/* Claim Action Box */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem' }}>Claim & Dispatch</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Claiming this donation reserves the surplus for your NGO and generates an optimized cold-chain pickup schedule with turn-by-turn navigation.
            </p>

            {donation.status === 'available' ? (
              <button
                onClick={handleClaim}
                disabled={claiming}
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
              >
                {claiming ? 'Reserving Food...' : '✓ Claim This Donation Now'}
              </button>
            ) : (
              <div style={{ textAlign: 'center', padding: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ✓ Claimed by {donation.claimedByName || 'Green Earth Outreach'}
              </div>
            )}

            <button
              onClick={() => navigate('/ngo/ai-chat')}
              className="btn btn-secondary"
              style={{ width: '100%', marginTop: '0.75rem' }}
            >
              💬 Ask AI Assistant About This Food
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
