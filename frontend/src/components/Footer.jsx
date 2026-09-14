import React from 'react';
import { Link } from '../context/RouterContext';
import { LeafIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <div className="brand-logo-mark" style={{ width: '22px', height: '22px' }}>
              <LeafIcon size={14} />
            </div>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>EcoShare.ai</span>
          </div>
          <p>
            Automated food recovery infrastructure connecting commercial kitchens and food producers with verified community nutrition networks.
          </p>
          <div style={{ marginTop: '0.85rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>HACCP Compliant</span>
            <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>Good Samaritan Protected</span>
          </div>
        </div>

        <div className="footer-column">
          <h4>Platform</h4>
          <ul>
            <li><Link to="/ngo/available">Available Surplus</Link></li>
            <li><Link to="/donor/create">Post a Donation</Link></li>
            <li><Link to="/ngo/ai-chat">AI Logistics Assistant</Link></li>
            <li><Link to="/about">Verification Standards</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Organizations</h4>
          <ul>
            <li><Link to="/register">NGO Registration</Link></li>
            <li><Link to="/register">Commercial Donors</Link></li>
            <li><Link to="/about">Food Safety Protocols</Link></li>
            <li><Link to="/about">Liability Safeguards</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Dispatch Alerts</h4>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
            Receive notices when commercial surplus becomes available in your service area.
          </p>
          <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', gap: '0.35rem' }}>
            <input
              type="email"
              placeholder="work@organization.org"
              className="form-control"
              style={{ fontSize: '0.8125rem', padding: '0.4rem 0.6rem' }}
            />
            <button type="submit" className="btn btn-secondary btn-sm">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div>
          &copy; {new Date().getFullYear()} EcoShare Operations, Inc. All rights reserved.
        </div>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <Link to="/about">Privacy</Link>
          <Link to="/about">Terms</Link>
          <Link to="/about">Security & Compliance</Link>
        </div>
      </div>
    </footer>
  );
}
