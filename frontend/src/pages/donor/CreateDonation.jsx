import React, { useState } from 'react';
import { useNavigate } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import aiService from '../../services/aiService';
import { SparklesIcon, CheckCircleIcon, ThermometerIcon, ArrowRightIcon } from '../../components/Icons';

export default function CreateDonation() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    category: 'prepared_food',
    quantity: '',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    pickupHours: 'Today between 2:00 PM - 5:30 PM',
    address: user?.address || '142 Market Street, San Francisco, CA',
    temperatureRequirement: 'Refrigerated cold-chain (< 4°C / 40°F)',
    safetyConfirmed: true,
  });

  const [aiScanning, setAiScanning] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleRunAIScan = async () => {
    setAiScanning(true);
    try {
      const analysis = await aiService.analyzeImage(formData.imageUrl, formData.title, formData.category);
      const ocr = await aiService.extractExpiryOcr(formData.imageUrl);
      setAiResult({ ...analysis, ...ocr });
    } catch (err) {
      console.error(err);
    } finally {
      setAiScanning(false);
    }
  };

  const handleLoadPreset = (preset) => {
    if (preset === 'meals') {
      setFormData({
        ...formData,
        title: '40 Portioned Roast Chicken & Grain Bowls',
        category: 'prepared_food',
        quantity: '40 individual meal containers',
        description: 'Prepared in commercial health-inspected kitchen for corporate event. Chilled via blast chiller within 90 minutes. Contains poultry, sesame, soy.',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
        temperatureRequirement: 'Refrigerated cold-chain (< 4°C / 40°F)',
      });
    } else if (preset === 'produce') {
      setFormData({
        ...formData,
        title: '90 kg Gala Apples & Fresh Pears',
        category: 'fresh_produce',
        quantity: '5 wooden field crates (approx 90 kg)',
        description: 'Orchard surplus harvest. Firm, cosmetically irregular, high nutritional value. No processing or added preservatives.',
        imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80',
        temperatureRequirement: 'Ambient cool ventilated storage',
      });
    } else {
      setFormData({
        ...formData,
        title: '30 Artisan Sourdough Boules',
        category: 'bakery',
        quantity: '30 loaves in food-grade kraft bags',
        description: 'Baked this morning using organic sourdough starter and whole wheat flour. Sealed in food-safe unbleached bags.',
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
        temperatureRequirement: 'Ambient dry storage',
      });
    }
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.quantity) {
      alert('Please enter a listing title and quantity.');
      return;
    }
    if (!formData.safetyConfirmed) {
      alert('Please confirm adherence to food safety standards.');
      return;
    }

    const draft = {
      ...formData,
      donorId: user?.id || 'user-donor-1',
      donorName: user?.organization || user?.name || 'Artisan Hearth Bakery',
      aiAnalysis: aiResult || {
        freshnessScore: 95,
        qualityGrade: 'A',
        detectedItems: [formData.title],
        ocrExtractedDate: 'Standard safe distribution window',
        temperatureRequirement: formData.temperatureRequirement,
      },
    };

    localStorage.setItem('ecoshare_draft_donation', JSON.stringify(draft));
    navigate('/donor/review');
  };

  return (
    <div className="page-container" style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Post Surplus Food Listing</h1>
          <p className="page-subtitle">
            Provide batch details for automated quality evaluation, cold-chain scheduling, and non-profit dispatch.
          </p>
        </div>
      </div>

      {/* Preset Fill Shortcuts */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', background: 'var(--bg-subtle)', padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Sample Batch Presets:
        </span>
        <button type="button" onClick={() => handleLoadPreset('meals')} className="btn btn-secondary btn-sm">
          Prepared Entrees
        </button>
        <button type="button" onClick={() => handleLoadPreset('produce')} className="btn btn-secondary btn-sm">
          Farm Produce
        </button>
        <button type="button" onClick={() => handleLoadPreset('bakery')} className="btn btn-secondary btn-sm">
          Bakery Batch
        </button>
      </div>

      <form onSubmit={handleProceedToReview} className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-default)', paddingBottom: '0.5rem' }}>
          Batch Specifications
        </h2>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Batch Title *</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="form-control"
              placeholder="e.g. 50 Gourmet Bento Lunches"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="form-control"
            >
              <option value="prepared_food">Prepared Food (Chilled or Hot-Held)</option>
              <option value="fresh_produce">Fresh Produce (Raw Fruits & Vegetables)</option>
              <option value="bakery">Bakery & Grains</option>
              <option value="packaged_groceries">Packaged / Canned Dry Goods</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Quantity & Unit Count *</label>
            <input
              type="text"
              name="quantity"
              required
              value={formData.quantity}
              onChange={handleChange}
              className="form-control"
              placeholder="e.g. 40 portions (in 10 sealed trays)"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Available Collection Window</label>
            <input
              type="text"
              name="pickupHours"
              value={formData.pickupHours}
              onChange={handleChange}
              className="form-control"
              placeholder="e.g. Today between 2:00 PM - 5:00 PM"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description & Allergen Declaration</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="form-control"
            placeholder="List ingredients, declared allergens (gluten, dairy, nuts), preparation timeline, and packaging method..."
          />
        </div>

        {/* Quality Audit & OCR */}
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '1.5rem 0 1rem', borderBottom: '1px solid var(--border-default)', paddingBottom: '0.5rem' }}>
          Quality & OCR Verification
        </h2>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div>
            <div className="form-group">
              <label className="form-label">Packaging Inspection Image URL</label>
              <input
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                className="form-control"
              />
            </div>
            <button
              type="button"
              onClick={handleRunAIScan}
              disabled={aiScanning}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              <SparklesIcon size={15} />
              {aiScanning ? 'Auditing Batch...' : 'Run Vision & OCR Quality Check'}
            </button>
          </div>

          <div>
            {formData.imageUrl && (
              <img
                src={formData.imageUrl}
                alt="Donation preview"
                style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}
              />
            )}
          </div>
        </div>

        {/* Diagnostic Output */}
        {aiResult && (
          <div className="ai-audit-banner" style={{ marginTop: '1rem' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-green">
                  <CheckCircleIcon size={12} />
                  Inspection Cleared • Grade {aiResult.qualityGrade}
                </span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Freshness Score: {aiResult.freshnessScore}%
                </span>
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                <strong>Detected Contents:</strong> {aiResult.detectedItems?.join(', ')}
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
                <strong>OCR Timestamp Verification:</strong> {aiResult.ocrExtractedDate || aiResult.ocrDetectedText}
              </p>
            </div>
          </div>
        )}

        {/* Logistics & Safety Declaration */}
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '1.5rem 0 1rem', borderBottom: '1px solid var(--border-default)', paddingBottom: '0.5rem' }}>
          Dispatch Location & Food Safety Compliance
        </h2>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Collection Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Storage Requirement</label>
            <input
              type="text"
              name="temperatureRequirement"
              value={formData.temperatureRequirement}
              onChange={handleChange}
              className="form-control"
            />
          </div>
        </div>

        <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', margin: '0.5rem 0 1.25rem', border: '1px solid var(--border-default)' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="safetyConfirmed"
              checked={formData.safetyConfirmed}
              onChange={handleChange}
              style={{ marginTop: '0.2rem', accentColor: 'var(--emerald-700)' }}
            />
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              I certify that this surplus was prepared under applicable health and sanitary codes, stored within temperature thresholds, and donated in good faith under the Bill Emerson Good Samaritan Act.
            </span>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => navigate('/donor/dashboard')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
          >
            Review & Publish Listing
            <ArrowRightIcon size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
