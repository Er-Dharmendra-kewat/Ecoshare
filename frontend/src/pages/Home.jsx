import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import DonationCard from '../components/DonationCard';
import donationService from '../services/donationService';
import mockStore from '../services/mockData';
import { SparklesIcon, TruckIcon, ShieldIcon, PackageIcon, ArrowRightIcon } from '../components/Icons';

export default function Home() {
  const navigate = useNavigate();
  const { switchDemoRole } = useAuth();
  const [featuredDonations, setFeaturedDonations] = useState([]);
  const [calculatorKg, setCalculatorKg] = useState(80);
  const stats = mockStore.getPlatformStats();

  useEffect(() => {
    donationService.getAllDonations({ status: 'available' }).then((data) => {
      setFeaturedDonations(data.slice(0, 3));
    });
  }, []);

  const calculatedMeals = Math.round(calculatorKg * 2.2);
  const calculatedCO2 = Math.round(calculatorKg * 2.5);

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-tag">
          <SparklesIcon size={14} />
          <span>Automated Commercial Food Recovery</span>
        </div>
        <h1 className="hero-title">
          Commercial food surplus, <span className="text-gradient">redirected</span> before it becomes waste.
        </h1>
        <p className="hero-description">
          EcoShare connects restaurants, corporate cafeterias, and distributors with accredited community kitchens. Computer vision audits food safety and expiration codes in seconds, routing drivers along compliant cold-chain corridors.
        </p>

        <div className="hero-buttons">
          <button
            onClick={() => {
              switchDemoRole('donor');
              navigate('/donor/create');
            }}
            className="btn btn-primary btn-lg"
          >
            Post Surplus Batch
            <ArrowRightIcon size={16} />
          </button>
          <button
            onClick={() => {
              switchDemoRole('ngo');
              navigate('/ngo/available');
            }}
            className="btn btn-secondary btn-lg"
          >
            Claim as Verified NGO
          </button>
          <Link to="/about" className="btn btn-outline btn-lg">
            Safety & Compliance
          </Link>
        </div>
      </section>

      {/* Verified Metrics Strip */}
      <section className="grid-4">
        <div className="stat-card">
          <span className="stat-label">Meals Recovered</span>
          <span className="stat-value">{stats.mealsRescued.toLocaleString()}</span>
          <span className="stat-trend">Based on 1.2 lb / meal standard</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Emissions Diverted</span>
          <span className="stat-value">{stats.co2KgAvoided.toLocaleString()} kg</span>
          <span className="stat-trend">EPA WARM model metric</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Accredited Non-Profits</span>
          <span className="stat-value">{stats.activePartners}</span>
          <span className="stat-trend">501(c)(3) audited network</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Pickup Time</span>
          <span className="stat-value">34 min</span>
          <span className="stat-trend">Rapid cold-chain transfer</span>
        </div>
      </section>

      {/* Protocol Architecture (Workflow) */}
      <section style={{ margin: '1rem 0' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <span className="badge badge-gray" style={{ marginBottom: '0.5rem' }}>Operating Protocol</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
            Built for rigorous food safety standards
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Every donation is verified and scheduled through three deterministic checkpoints.
          </p>
        </div>

        <div className="grid-3">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PackageIcon size={18} />
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>01</span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Packaging & Quality Scan
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
              Donors upload a batch photo. Computer vision algorithms audit packaging integrity, classify ingredients, and read printed expiration timestamps via OCR.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldIcon size={18} />
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>02</span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Algorithmic Capacity Match
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
              Surplus items are prioritized to nearby recipient facilities based on verified refrigeration capacity, meal distribution schedules, and dietary fit.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TruckIcon size={18} />
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>03</span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Cold-Chain Collection
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
              Drivers collect food with pre-routed navigation, digital collection manifests, and temperature verification before handoff to food shelters.
            </p>
          </div>
        </div>
      </section>

      {/* Live Available Food Feed */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Available Surplus Batches</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Batches currently ready for scheduled pickup by accredited organizations.
            </p>
          </div>
          <Link to="/ngo/available" className="btn btn-secondary btn-sm">
            View All Batches →
          </Link>
        </div>

        <div className="grid-3">
          {featuredDonations.map((donation) => (
            <DonationCard key={donation.id} donation={donation} />
          ))}
        </div>
      </section>

      {/* Sustainability Impact Calculator */}
      <section className="card" style={{ background: 'var(--bg-surface)' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <span className="badge badge-gray" style={{ marginBottom: '0.5rem' }}>Environmental Modeling</span>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Estimate Your Diversion Impact
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Calculate the direct community nutrition and landfill emissions avoided by rescuing surplus.
            </p>
          </div>

          <div style={{ background: 'var(--bg-subtle)', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Surplus Batch Size:</span>
              <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--emerald-700)' }}>{calculatorKg} kg</span>
            </div>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={calculatorKg}
              onChange={(e) => setCalculatorKg(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--emerald-700)', height: '6px', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.35rem' }}>
              <span>10 kg (Bakery surplus)</span>
              <span>250 kg (Hotel banquet)</span>
              <span>500 kg (Produce depot)</span>
            </div>
          </div>

          <div className="grid-2">
            <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--emerald-700)', letterSpacing: '-0.03em' }}>
                {calculatedMeals.toLocaleString()}
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                Nourishing Meals Prepared
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Standardized meal portioning distributed through community dining rooms.
              </p>
            </div>

            <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
                {calculatedCO2.toLocaleString()} kg
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                CO₂e Landfill Emissions Avoided
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Preventing organic decomposition and methane venting in municipal landfills.
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button
              onClick={() => {
                switchDemoRole('donor');
                navigate('/donor/create');
              }}
              className="btn btn-primary"
            >
              Post a Food Surplus Batch →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
