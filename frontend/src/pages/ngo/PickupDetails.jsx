import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from '../../context/RouterContext';
import ngoService from '../../services/ngoService';
import mapService from '../../services/mapService';
import Loading from '../../components/Loading';

export default function PickupDetails() {
  const { id } = useParams('/ngo/pickup/:id');
  const navigate = useNavigate();
  const [pickup, setPickup] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (id) {
      ngoService.getPickupById(id)
        .then(async (data) => {
          setPickup(data);
          const routeInfo = await mapService.getRoute(data.pickupAddress, data.destinationAddress);
          setRoute(routeInfo);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  const handleCompletePickup = async () => {
    setCompleting(true);
    try {
      await ngoService.completePickup(pickup.id);
      const updated = await ngoService.getPickupById(pickup.id);
      setPickup(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) return <Loading message="Calculating route dispatch..." />;
  if (!pickup) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '3rem auto', textAlign: 'center' }}>
        <h2>Pickup Not Found</h2>
        <button onClick={() => navigate('/ngo/history')} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Back to Pickups
        </button>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/ngo/history')}
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: '0.75rem' }}
          >
            ← Back to Pickup Logs
          </button>
          <h1 className="page-title">Pickup & Route Dispatch</h1>
          <p className="page-subtitle">
            Item: <strong>{pickup.donationTitle}</strong>
          </p>
        </div>
        <div>
          <span className={`badge ${pickup.status === 'completed' ? 'badge-green' : 'badge-amber'}`}>
            Status: {pickup.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Route Guidance */}
        <div className="card">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            🗺️ Cold-Chain Route Plan
          </h3>

          <div style={{
            background: 'var(--bg-main)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            marginBottom: '1.25rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>Est. Transit Time:</span>
              <strong style={{ color: 'var(--primary)' }}>{route?.estimatedMinutes || 12} minutes</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>Route Distance:</span>
              <strong>{route?.distanceKm || 2.1} km</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>CO₂ Saved on Trip:</span>
              <strong style={{ color: '#0284c7' }}>{route?.co2SavedKg || 1.4} kg</strong>
            </div>
          </div>

          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Turn-by-Turn Navigation
          </h4>
          <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
            {route?.waypoints?.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Contact & Completion Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              Donor Dispatch Details
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>Donor Business:</strong>
                <p style={{ fontWeight: 600 }}>{pickup.donorName}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>Collection Address:</strong>
                <p style={{ fontWeight: 600 }}>📍 {pickup.pickupAddress}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>On-Site Contact:</strong>
                <p style={{ fontWeight: 600 }}>📞 {pickup.contactPerson} ({pickup.contactPhone})</p>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>Special Instructions:</strong>
                <p style={{ color: 'var(--text-main)' }}>{pickup.instructions}</p>
              </div>
            </div>
          </div>

          <div className="card" style={{ background: pickup.status === 'completed' ? '#ecfdf5' : 'var(--bg-surface)' }}>
            <h4 style={{ fontWeight: 800, marginBottom: '0.5rem' }}>
              {pickup.status === 'completed' ? '✓ Delivery Completed' : 'Finalize Pickup'}
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              {pickup.status === 'completed'
                ? `Collected and safely checked into community inventory at ${new Date(pickup.completedTime).toLocaleTimeString()}.`
                : 'Confirm collection and thermal handoff from the donor location.'}
            </p>

            {pickup.status !== 'completed' ? (
              <button
                onClick={handleCompletePickup}
                disabled={completing}
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
              >
                {completing ? 'Updating...' : '✓ Confirm Pickup Collected'}
              </button>
            ) : (
              <button
                onClick={() => navigate('/ngo/dashboard')}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                Back to NGO Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
