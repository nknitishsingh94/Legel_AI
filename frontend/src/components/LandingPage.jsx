import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Menu, X, Sparkles, Play, Scale, ShieldCheck } from 'lucide-react';
import InteractiveFeatures from './InteractiveFeatures';
import UseCasesSection from './UseCasesSection';
import ArticlesSection from './ArticlesSection';
import PricingSection from './PricingSection';
import Testimonials from './Testimonials';
import MegaMenu from './MegaMenu';
import CTALeadForm from './CTALeadForm';
import Footer from './Footer';
import AnimatedBackground from './AnimatedBackground';
import Lawyer3DShowcase from './Lawyer3DShowcase';

const HERO_LIVE_EVENTS = [
  { title: 'Bail Draft Ready', desc: 'Anticipatory Bail prepared under BNSS Section 482' },
  { title: 'Petition Drafted', desc: 'Special Leave Petition (SLP) generated for Supreme Court' },
  { title: 'Citation Verified', desc: '12 High Court precedents verified with AIR records' },
  { title: 'Aadhaar eSign Live', desc: 'Multi-party IT Act Sec 10A execution sealed' }
];

const LandingPage = ({ onGetStarted, onLoginClick, onAboutClick, onNavigate, user }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });
  const [tickerIdx, setTickerIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTickerIdx(i => (i + 1) % HERO_LIVE_EVENTS.length), 2800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      const scrollTimer = setTimeout(() => {
        const el = document.querySelector(window.location.hash);
        if (el) el.scrollIntoView({ behavior: 'auto' });
      }, 400);
      return () => clearTimeout(scrollTimer);
    }
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 9, ry: x * 11 });
  };

  const currentEvent = HERO_LIVE_EVENTS[tickerIdx];

  return (
    <div className="landing-page animate-fade-in">
      {/* Slow Color-Shifting Hazy Atmospheric Background */}
      <AnimatedBackground preset="emerald" showControls={false} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
        {/* Modern Sticky Glass Navbar */}
        <nav className="navbar">
          <div className="sidebar-logo" style={{ marginBottom: 0 }}>
            <img
              src="/logo.jpg"
              alt="Wakalat AI Logo"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                objectFit: 'cover',
                boxShadow: '0 2px 10px rgba(16, 185, 129, 0.2)'
              }}
            />
            <div className="brand-name">
              Wakalat<span style={{ color: '#10b981' }}>AI</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="nav-links hide-on-mobile">
            <MegaMenu title="Products" />
            <a href="#vakil-3d" className="nav-item">
              3D Showcase
            </a>
            <a href="#learn" className="nav-item">
              Learn <ChevronDown size={14} style={{ opacity: 0.7 }} />
            </a>
            <a href="#pricing" className="nav-item">
              Pricing
            </a>
            <a href="#" onClick={(e) => { e.preventDefault(); onAboutClick(); }} className="nav-item">
              About Us <ChevronDown size={14} style={{ opacity: 0.7 }} />
            </a>
          </div>

          {/* Action Buttons */}
          <div className="nav-actions hide-on-mobile">
            {user ? (
              <button className="nav-btn-getstarted" onClick={() => onGetStarted()}>
                Open Chambers Dashboard
              </button>
            ) : (
              <>
                <button className="nav-btn-signin" onClick={onLoginClick}>
                  Sign In
                </button>
                <button className="nav-btn-getstarted" onClick={() => onGetStarted()}>
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-toggle show-on-mobile"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X size={24} color="#0f172a" /> : <Menu size={24} color="#0f172a" />}
          </button>

          {/* Mobile Menu Dropdown */}
          {isMobileMenuOpen && (
            <div className="mobile-dropdown-menu animate-fade-in">
              <a href="#vakil-3d" onClick={() => setIsMobileMenuOpen(false)}>3D Showcase</a>
              <a href="#learn" onClick={() => setIsMobileMenuOpen(false)}>Learn</a>
              <a href="#pricing" onClick={() => setIsMobileMenuOpen(false)}>Pricing</a>
              <a href="#" onClick={(e) => { e.preventDefault(); onAboutClick(); setIsMobileMenuOpen(false); }}>About Us</a>
              <hr style={{ margin: '14px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
              {!user && (
                <button className="nav-btn-signin" style={{ width: '100%', marginBottom: '10px' }} onClick={onLoginClick}>
                  Sign In
                </button>
              )}
              <button className="nav-btn-getstarted" style={{ width: '100%' }} onClick={() => onGetStarted()}>
                {user ? 'Open Dashboard' : 'Get Started'}
              </button>
            </div>
          )}
        </nav>

        {/* Hero Section */}
        <header className="hero-section animate-slide-up">
          <div className="hero-layout-grid">
            <div className="hero-left-content">
              {/* Feature Badge */}
              <div className="hero-badge animate-fade-in">
                <span className="badge-sparkle"><Sparkles size={14} color="#10b981" /></span>
                <span>AI Operating System for Legal Professionals</span>
                <ChevronRight size={14} style={{ opacity: 0.6 }} />
              </div>

              <h1 className="hero-title">
                <span className="hero-title-gradient">The Future of</span>{' '}
                <span className="hero-title-dark">Legal Research is Here.</span>
              </h1>

              <p className="hero-subtitle">
                Wakalat AI empowers advocates, legal teams, and law firms to draft court-ready petitions, analyze complex judgements, and verify precedents in seconds.
              </p>

              <div className="hero-buttons">
                <button className="btn-primary hero-btn-main" onClick={() => onGetStarted()}>
                  <span>{user ? 'Open Dashboard' : 'Get Started for Free'}</span>
                  <ChevronRight size={18} />
                </button>
                <a href="#vakil-3d" className="btn-outline hero-btn-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <Play size={16} /> Watch 3D Vakil Demo
                </a>
              </div>

              {/* Trust Metrics Bar */}
              <div className="hero-metrics-bar">
                <div className="metric-box">
                  <div className="metric-value">10,000+</div>
                  <div className="metric-label">Judgements Indexed</div>
                </div>
                <div className="metric-divider" />
                <div className="metric-box">
                  <div className="metric-value">99.4%</div>
                  <div className="metric-label">Precedent Accuracy</div>
                </div>
                <div className="metric-divider" />
                <div className="metric-box">
                  <div className="metric-value">BNS / BNSS</div>
                  <div className="metric-label">New Codes Ready</div>
                </div>
              </div>
            </div>

            {/* 3D Interactive Vakil Graphic + Live Activity Ticker */}
            <div className="hero-right-content">
              <div
                className="hero-vakil-3d-frame"
                onMouseMove={handleHeroMouseMove}
                onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
                style={{
                  transform: `perspective(1000px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`
                }}
              >
                <img
                  src="/images/vakil-3d-hero.jpg"
                  alt="Wakalat AI 3D Advocate Graphic"
                  className="hero-vakil-3d-img"
                />
                <div className="hero-vakil-overlay-grad" />

                <div className="hero-vakil-top-badge">
                  <span className="hero-vakil-pill">
                    <Scale size={13} color="#10b981" /> 3D AI VAKIL ENGINE
                  </span>
                  <a href="#vakil-3d" className="hero-vakil-watch-btn">
                    <Play size={12} fill="#0f172a" /> 3D Video
                  </a>
                </div>

                <div className="hero-vakil-bottom-feed">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: '#6ee7b7', textTransform: 'uppercase' }}>
                      LIVE CHAMBERS ACTIVITY
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff' }}>{currentEvent.title}</div>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{currentEvent.desc}</div>
                    </div>
                    <ShieldCheck size={20} color="#10b981" style={{ flexShrink: 0 }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Interactive 3D Lawyer Video & Motion Showcase */}
        <Lawyer3DShowcase onGetStarted={onGetStarted} />

        {/* Features Section */}
        <section id="features" className="landing-section-wrapper">
          <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
            <InteractiveFeatures onGetStarted={onGetStarted} />
          </div>
        </section>

        {/* Use Cases / Practice Areas */}
        <UseCasesSection onGetStarted={onGetStarted} />

        {/* Pricing / Billing Plans */}
        <PricingSection onGetStarted={() => onGetStarted()} user={user} />

        {/* CTA Lead Form */}
        <CTALeadForm onGetStarted={() => onGetStarted()} />

        {/* Articles / Insights */}
        <ArticlesSection onNavigate={onNavigate} />

        {/* Testimonials */}
        <Testimonials />

        {/* Footer */}
        <Footer onGetStarted={() => onGetStarted()} onNavigate={onNavigate} />
      </div>
    </div>
  );
};

export default LandingPage;
