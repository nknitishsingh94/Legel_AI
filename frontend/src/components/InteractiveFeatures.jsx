import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

const featuresData = [
  {
    id: 'case-management',
    label: 'Case Management System',
    title: 'Streamline your legal practice.',
    desc: 'Manage clients, hearings, case files, and documents in one unified platform built specifically for Indian law firms.',
    targetTab: 'overview'
  },
  {
    id: 'ai-research',
    label: 'AI Research',
    title: 'Find precedents instantly.',
    desc: 'Our AI understands the legal context, not just keywords, to find the exact case laws and statutes you need across all jurisdictions.',
    targetTab: 'chat'
  },
  {
    id: 'drafting',
    label: 'Drafting',
    title: 'Automated legal drafting.',
    desc: 'Generate error-free NDAs, employment contracts, notices, and pleadings in minutes with our intelligent drafting assistant.',
    targetTab: 'drafting'
  },
  {
    id: 'case-analysis',
    label: 'Case File Analysis',
    title: 'Understand complex cases fast.',
    desc: 'Upload lengthy court documents and get instant, accurate summaries highlighting the most critical arguments and liabilities.',
    targetTab: 'summary'
  },
  {
    id: 'judgement-search',
    label: 'Judgement Search',
    title: 'Comprehensive judgement database.',
    desc: 'Access an exhaustive, constantly updated database of Supreme Court and High Court judgements with AI-powered search.',
    targetTab: 'chat'
  },
  {
    id: 'pdf-tools',
    label: 'PDF Tools',
    title: 'Smart PDF management.',
    desc: 'Extract text, compare versions side-by-side, and audit legal PDFs for risk clauses and BNS compliance.',
    targetTab: 'compare'
  },
  {
    id: 'internship-portal',
    label: 'Digital eSign Vault',
    title: 'Legally compliant Aadhaar eSign.',
    desc: 'Send contracts for multi-party signing via UIDAI Aadhaar OTP, DigiLocker MeriPehchan, and Offline OKYC.',
    targetTab: 'files'
  }
];

const InteractiveFeatures = ({ onGetStarted }) => {
  const [activeTab, setActiveTab] = useState(featuresData[0].id);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveTab((prev) => {
        const currentIndex = featuresData.findIndex((f) => f.id === prev);
        const nextIndex = (currentIndex + 1) % featuresData.length;
        return featuresData[nextIndex].id;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const activeFeature = featuresData.find((f) => f.id === activeTab);

  return (
    <div
      className="interactive-features-container"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="interactive-layout">
        {/* Left Column: Heading & Tabs */}
        <div className="tabs-column">
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 className="interactive-title">
              <span style={{ fontWeight: 800, color: '#1f2937', display: 'block' }}>One platform to</span>
              <span style={{ fontWeight: 400, color: '#4b5563', display: 'block' }}>incorporate all your</span>
              <span style={{ fontWeight: 400, color: '#b8860b', display: 'block' }}>legal needs</span>
            </h2>
          </div>

          <div className="tabs-list">
            {featuresData.map((feature) => (
              <button
                key={feature.id}
                className={`feature-tab ${activeTab === feature.id ? 'active' : ''}`}
                onClick={() => setActiveTab(feature.id)}
                onMouseEnter={() => setActiveTab(feature.id)}
              >
                {feature.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Content */}
        <div className="content-column">
          <div key={activeTab} className="feature-content animate-slide-up">
            <h2 className="content-title">{activeFeature.title}</h2>
            <p className="content-desc">{activeFeature.desc}</p>
            <button
              type="button"
              className="explore-button"
              onClick={() => onGetStarted && onGetStarted(activeFeature.targetTab)}
              style={{ border: 'none', cursor: 'pointer' }}
            >
              <span>Explore {activeFeature.label}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveFeatures;
