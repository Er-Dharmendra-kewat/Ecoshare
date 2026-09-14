import React, { useState, useEffect } from 'react';
import { useNavigate } from '../../context/RouterContext';
import ngoService from '../../services/ngoService';

export default function VerifyNGOs() {
  const navigate = useNavigate();
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNgos = async () => {
    setLoading(true);
    const data = await ngoService.getAllNGOs();
    setNgos(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchNgos();
  }, []);

  const handleVerify = async (ngoId, isApproved) => {
    await ngoService.verifyNGO(ngoId, isApproved);
    fetchNgos();
  };

  const pendingList = ngos.filter((n) => !n.verified);
  const verifiedList = ngos.filter((n) => n.verified);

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
          <h1 className="page-title">NGO Partner Verification Queue</h1>
          <p className="page-subtitle">
            Audit non-profit tax credentials, health permits, and refrigerated cold-chain capabilities.
          </p>
        </div>
      </div>

      {/* Pending Applications Section */}
      <div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>
          Pending Applications ({pendingList.length})
        </h2>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading verification records...</p>
        ) : pendingList.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem', background: '#ecfdf5' }}>
            <p style={{ color: '#065f46', fontWeight: 700 }}>
              ✓ All NGO accreditation applications are currently up to date!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingList.map((ngo) => (
              <div key={ngo.id} className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <span className="badge badge-amber" style={{ marginBottom: '0.5rem' }}>Pending Audit</span>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{ngo.name}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      Contact: <strong>{ngo.contactPerson}</strong> ({ngo.email})
                    </p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginTop: '0.25rem' }}>
                      Registration ID: <code>{ngo.registrationNumber}</code> • Service Area: {ngo.serviceArea}
                    </p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Transport Capability: {ngo.vehicleTypes?.join(', ') || 'Standard vehicles'}
                    </p>
                    {ngo.documents && (
                      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                        {ngo.documents.map((doc, idx) => (
                          <span key={idx} style={{ fontSize: '0.75rem', background: 'var(--bg-main)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                            📄 {doc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => handleVerify(ngo.id, true)}
                      className="btn btn-primary btn-sm"
                    >
                      ✓ Approve & Verify
                    </button>
                    <button
                      onClick={() => handleVerify(ngo.id, false)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--danger)' }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verified List */}
      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>
          Accredited Active NGOs ({verifiedList.length})
        </h2>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Primary Contact</th>
                <th>Registration #</th>
                <th>Service Area</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {verifiedList.map((ngo) => (
                <tr key={ngo.id}>
                  <td><strong>{ngo.name}</strong></td>
                  <td>{ngo.contactPerson} ({ngo.email})</td>
                  <td><code>{ngo.registrationNumber}</code></td>
                  <td>{ngo.serviceArea}</td>
                  <td>
                    <span className="badge badge-green">✓ Accredited</span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleVerify(ngo.id, false)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
