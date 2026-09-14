import React from 'react';
import { Link } from '../context/RouterContext';

export default function About() {
  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">About EcoShare-AI</h1>
          <p className="page-subtitle">
            Combating global hunger and eliminating commercial food waste through ethical AI and precision logistics.
          </p>
        </div>
      </div>

      {/* Mission Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-surface), var(--primary-light))', borderColor: 'var(--primary-border)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--primary)' }}>
          Our Core Mission
        </h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', lineHeight: 1.7 }}>
          Over one-third of all food produced globally goes to waste, while hundreds of millions face food insecurity every single day. EcoShare-AI exists to bridge this structural inefficiency by automating real-time quality verification, matching surplus inventory to verified community kitchens, and ensuring end-to-end food safety.
        </p>
      </div>

      {/* Sustainable Development Goals */}
      <section>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>
          Aligned With United Nations Sustainable Goals
        </h2>
        <div className="grid-2">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '2rem' }}>🥣</span>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>UN SDG 2: Zero Hunger</h3>
                <span className="badge badge-green">Target 2.1 & 2.2</span>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Ensuring accessible, nutritious, and wholesome food for all people—in particular vulnerable communities and individuals in emergency shelters.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '2rem' }}>♻️</span>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>UN SDG 12: Responsible Consumption</h3>
                <span className="badge badge-blue">Target 12.3</span>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Halving per capita global food waste at the retail and consumer levels and reducing food losses along production and supply chains.
            </p>
          </div>
        </div>
      </section>

      {/* Proprietary AI Technology Breakdown */}
      <section>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>
          Our Core AI & Vision Technologies
        </h2>
        <div className="grid-3">
          <div className="card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👁️</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Computer Vision Quality Auditing
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Multi-label classification models assess visual freshness, detect bruising or seal breaches, and calculate a standardized Freshness Index (0–100%) before an item is listed.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📄</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Automated OCR Expiry Extraction
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Optical Character Recognition identifies printed "Best Before", "Use By", and batch lot codes on packaging, standardizing safe time-to-distribution windows.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📍</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Cold-Chain Dynamic Routing
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Optimizes vehicle transport paths considering traffic, delivery deadlines, and vehicle refrigeration capacity to maintain strict HACCP cold-chain compliance.
            </p>
          </div>
        </div>
      </section>

      {/* Food Safety & Legal Protections */}
      <section className="card" style={{ background: 'var(--bg-surface)' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          Legal Protection & Food Safety Assurance
        </h2>
        <div className="grid-2">
          <div>
            <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
              Bill Emerson Good Samaritan Act
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Protects donors (restaurants, caterers, corporations) and recipient non-profits from criminal and civil liability when donating apparently wholesome food in good faith.
            </p>
          </div>
          <div>
            <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
              NGO Accreditation & Safety Checks
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Every NGO receiving perishable donations on EcoShare-AI is audited by platform administrators for valid 501(c)(3) tax status, safe food handling certification, and cold storage capability.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Ready to make a tangible community impact?
        </h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Join thousands of businesses and non-profits redirecting surplus food every day.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create an Account
          </Link>
          <Link to="/ngo/available" className="btn btn-secondary btn-lg">
            Browse Live Donations
          </Link>
        </div>
      </div>
    </div>
  );
}
