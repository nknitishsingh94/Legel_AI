import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, Sparkles, Scale, ShieldCheck, FileText,
  ChevronRight, Maximize2, X, Layers, Volume2, VolumeX
} from 'lucide-react';
import './Lawyer3DShowcase.css';

const SCENES = [
  {
    id: 'counsel',
    index: '01',
    duration: 6000,
    tag: 'AI LEGAL COUNSEL • BNS 2023',
    title: 'Meet Your 24/7 3D AI Vakil',
    subtitle: 'Instant statutory reasoning, Supreme Court citations, and bail strategy in English & Hindi.',
    image: '/images/vakil-3d-hero.jpg',
    imageAlt: '3D Indian Advocate with Holographic Legal Tablet',
    hudLeft: { label: 'Statutory Mapping', value: 'IPC 420 → BNS 318(4)' },
    hudRight: { label: 'Precedent Match', value: '99.4% Verified' },
    actionLabel: 'Ask AI Counsel',
    targetTab: 'chat'
  },
  {
    id: 'court',
    index: '02',
    duration: 6000,
    tag: '3D COURTROOM • DRAFTING STUDIO',
    title: 'Court-Ready Petitions in Seconds',
    subtitle: 'Generate Regular Bail, Anticipatory Bail (Sec 482 BNSS), Civil Plaints, and Sec 138 Notices.',
    image: '/images/vakil-3d-court.jpg',
    imageAlt: '3D Modern Indian Supreme Courtroom with Scales of Justice',
    hudLeft: { label: 'Active Template', value: 'Anticipatory Bail • BNSS 482' },
    hudRight: { label: 'Format Check', value: 'High Court Compliant' },
    actionLabel: 'Open Drafting Studio',
    targetTab: 'drafting'
  },
  {
    id: 'esign',
    index: '03',
    duration: 6000,
    tag: 'AADHAAR OKYC • MULTI-PARTY eSIGN',
    title: 'Cryptographic Execution & Risk Audit',
    subtitle: 'Audit 500-page PDFs for red flags and execute agreements via UIDAI Aadhaar OTP & DigiLocker.',
    image: '/images/vakil-3d-hero.jpg',
    imageAlt: '3D Advocate Cryptographic Signing Workflow',
    hudLeft: { label: 'IT Act 2000', value: 'Sec. 3A & 10A Certified' },
    hudRight: { label: 'SHA-256 Seal', value: 'BSA 2023 Sec. 63' },
    actionLabel: 'Try Contract Studio',
    targetTab: 'create'
  }
];

const Lawyer3DShowcase = ({ onGetStarted }) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ambientPulse, setAmbientPulse] = useState(true);
  const canvasRef = useRef(null);

  const currentScene = SCENES[sceneIndex];

  // Auto-advance 3D video reel
  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = 50;
    const totalMs = currentScene.duration;

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + (stepMs / totalMs) * 100;
        if (next >= 100) {
          setSceneIndex(idx => (idx + 1) % SCENES.length);
          return 0;
        }
        return next;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [isPlaying, sceneIndex, currentScene.duration]);

  // Real-time 3D Particle & Holographic Mesh Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let angle = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = Math.max(320, Math.floor(rect.width));
        canvas.height = Math.max(240, Math.floor(rect.height));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 42 }, (_, i) => ({
      theta: (i / 42) * Math.PI * 2,
      phi: Math.acos(2 * ((i * 0.6180339) % 1) - 1),
      radius: 130 + (i % 5) * 28,
      speed: 0.004 + (i % 4) * 0.0015,
      size: 1.5 + (i % 3) * 0.8,
      color: i % 3 === 0 ? 'rgba(245, 158, 11, 0.75)' : 'rgba(16, 185, 129, 0.75)'
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      if (isPlaying) angle += 0.008;

      // Subtle 3D orbital rings
      ctx.save();
      ctx.translate(cx, cy);
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.strokeStyle = r === 1 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(16, 185, 129, 0.16)';
        ctx.lineWidth = 1.2;
        const rx = Math.min(w, h) * (0.28 + r * 0.09);
        const ry = rx * (0.42 + Math.sin(angle + r) * 0.08);
        ctx.ellipse(0, 0, rx, ry, angle * (r % 2 === 0 ? 0.3 : -0.25), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Project 3D orbiting nodes
      for (const p of particles) {
        const t = p.theta + angle * (p.speed * 180);
        const x3 = p.radius * Math.sin(p.phi) * Math.cos(t);
        const y3 = p.radius * Math.cos(p.phi) * 0.65;
        const z3 = p.radius * Math.sin(p.phi) * Math.sin(t);
        const scale = 360 / (360 + z3 + 120);
        const px = x3 * scale;
        const py = y3 * scale;

        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(px, py, Math.max(1, p.size * scale), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isPlaying]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  const handleSelectScene = (idx) => {
    setSceneIndex(idx);
    setProgress(0);
  };

  const totalSeconds = Math.round(((sceneIndex * 6000) + (progress / 100) * 6000) / 1000);
  const formattedTime = `00:${String(Math.min(18, totalSeconds)).padStart(2, '0')} / 00:18`;

  return (
    <section id="vakil-3d" className="vakil3d-section">
      <div className="vakil3d-container">
        <div className="vakil3d-header">
          <div className="vakil3d-pill">
            <Sparkles size={14} /> INTERACTIVE 3D LEGAL SHOWCASE
          </div>
          <h2 className="vakil3d-heading">
            Experience the <span className="vakil3d-accent">3D AI Vakil</span> in Action
          </h2>
          <p className="vakil3d-sub">
            Interactive 3D courtroom &amp; advocate simulation — explore AI legal counsel, BNS/BNSS drafting, and Aadhaar eSign workflows.
          </p>
        </div>

        <div
          className={`vakil3d-stage-shell ${isFullscreen ? 'fullscreen' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          {isFullscreen && (
            <button
              type="button"
              className="vakil3d-close-fs"
              onClick={() => setIsFullscreen(false)}
              aria-label="Exit Fullscreen"
            >
              <X size={20} /> Close
            </button>
          )}

          {/* 3D Interactive Viewport */}
          <div
            className="vakil3d-viewport"
            style={{
              transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            }}
          >
            {/* Animated 3D Canvas Overlay */}
            <canvas ref={canvasRef} className="vakil3d-canvas" />

            {/* Ken-Burns 3D Motion Graphic Layer */}
            <div key={currentScene.id} className={`vakil3d-media-layer ${isPlaying ? 'playing' : 'paused'}`}>
              <img
                src={currentScene.image}
                alt={currentScene.imageAlt}
                className="vakil3d-img"
              />
              <div className="vakil3d-vignette" />
            </div>

            {/* Top HUD Bar */}
            <div className="vakil3d-hud-top">
              <div className="vakil3d-live-tag">
                <span className={`vakil3d-dot ${isPlaying ? 'pulse' : ''}`} />
                <span>{currentScene.tag}</span>
              </div>

              <div className="vakil3d-hud-actions">
                <button
                  type="button"
                  className="vakil3d-hud-btn"
                  onClick={() => setAmbientPulse(!ambientPulse)}
                  title={ambientPulse ? 'Visual EQ On' : 'Visual EQ Muted'}
                >
                  {ambientPulse ? <Volume2 size={15} /> : <VolumeX size={15} />}
                </button>
                <button
                  type="button"
                  className="vakil3d-hud-btn"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  title="Toggle Fullscreen Showcase"
                >
                  <Maximize2 size={15} />
                </button>
              </div>
            </div>

            {/* Floating 3D Holographic Cards */}
            <div className="vakil3d-holo-card left">
              <Scale size={16} color="#10b981" />
              <div>
                <div className="holo-label">{currentScene.hudLeft.label}</div>
                <div className="holo-val">{currentScene.hudLeft.value}</div>
              </div>
            </div>

            <div className="vakil3d-holo-card right">
              <ShieldCheck size={16} color="#f59e0b" />
              <div>
                <div className="holo-label">{currentScene.hudRight.label}</div>
                <div className="holo-val">{currentScene.hudRight.value}</div>
              </div>
            </div>

            {/* Bottom Caption & CTA Overlay */}
            <div className="vakil3d-caption-bar">
              <div className="vakil3d-caption-text">
                <div className="vakil3d-scene-num">SCENE {currentScene.index} / 03</div>
                <h3>{currentScene.title}</h3>
                <p>{currentScene.subtitle}</p>
              </div>

              <div className="vakil3d-caption-right">
                {ambientPulse && isPlaying && (
                  <div className="vakil3d-eq" aria-hidden="true">
                    <span /><span /><span /><span /><span />
                  </div>
                )}
                <button
                  type="button"
                  className="vakil3d-cta-btn"
                  onClick={() => onGetStarted && onGetStarted(currentScene.targetTab)}
                >
                  <span>{currentScene.actionLabel}</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Video Player Controls & Chapter Tabs */}
          <div className="vakil3d-controls-bar">
            <div className="vakil3d-play-controls">
              <button
                type="button"
                className="vakil3d-play-btn"
                onClick={() => setIsPlaying(!isPlaying)}
                aria-label={isPlaying ? 'Pause 3D Showcase' : 'Play 3D Showcase'}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{isPlaying ? 'Pause Reel' : 'Play Reel'}</span>
              </button>
              <span className="vakil3d-time">{formattedTime}</span>
            </div>

            <div className="vakil3d-chapters">
              {SCENES.map((sc, idx) => {
                const isActive = idx === sceneIndex;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    className={`vakil3d-chapter-btn ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectScene(idx)}
                  >
                    <div className="chapter-meta">
                      <span className="chapter-idx">{sc.index}</span>
                      <span className="chapter-title">{sc.title}</span>
                    </div>
                    <div className="chapter-progress-track">
                      <div
                        className="chapter-progress-fill"
                        style={{
                          width: idx < sceneIndex ? '100%' : (isActive ? `${progress}%` : '0%')
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Lawyer3DShowcase;
