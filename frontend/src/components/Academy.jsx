import React, { useState } from 'react';
import StaticPageLayout from './StaticPageLayout';
import { X } from 'lucide-react';

const LESSONS = {
  started: {
    title: 'Getting Started with Wakalat AI',
    badge: '3D Video Walkthrough',
    content: '1. Sign in to your Chambers Dashboard or switch workspaces from the top-left selector.\n2. Use AI Legal Counsel for instant BNS/BNSS/IPC case law analysis.\n3. Draft petitions in English or Hindi inside Drafting Studio, save to Workspace Files, and dispatch Multi-Party Aadhaar eSign links.'
  },
  prompts: {
    title: 'Advanced Legal Prompt Engineering',
    badge: 'Advocate Guide',
    content: '1. Always include the statute or section (e.g., "Section 482 BNSS Anticipatory Bail" or "Section 138 NI Act cheque bounce").\n2. Mention your jurisdiction (e.g., Delhi High Court, Allahabad High Court).\n3. Upload opposing party notices in Agreement Summary or Compare Agreements to extract risk clauses and deviations automatically.'
  }
};

const Academy = (props) => {
  const [activeLesson, setActiveLesson] = useState(null);

  return (
    <StaticPageLayout title="Wakalat AI Academy" {...props}>
      <p style={{ fontSize: '1.25rem', color: 'var(--accent-main)', fontWeight: 600, marginBottom: '2rem' }}>
        Master the art of AI-assisted legal research.
      </p>

      <p style={{ marginBottom: '1.5rem' }}>
        Welcome to the Wakalat AI Academy. Here you will find tutorials, interactive walkthroughs, and certification guides to help you maximize your productivity using our platform.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginTop: '3rem' }}>
        <div style={{ background: '#f9fafb', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '1.25rem', color: '#111827', fontWeight: 700, marginBottom: '0.5rem' }}>Getting Started</h4>
          <p style={{ fontSize: '0.95rem', marginBottom: '1.5rem' }}>Learn the basics of navigating Wakalat AI and setting up your first workspace.</p>
          <button
            type="button"
            onClick={() => setActiveLesson(LESSONS.started)}
            style={{ background: 'transparent', border: 'none', padding: 0, color: 'var(--accent-main)', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}
          >
            Watch Guide &rarr;
          </button>
        </div>
        <div style={{ background: '#f9fafb', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '1.25rem', color: '#111827', fontWeight: 700, marginBottom: '0.5rem' }}>Advanced Prompts</h4>
          <p style={{ fontSize: '0.95rem', marginBottom: '1.5rem' }}>Discover how to write the perfect prompts to extract specific case precedents.</p>
          <button
            type="button"
            onClick={() => setActiveLesson(LESSONS.prompts)}
            style={{ background: 'transparent', border: 'none', padding: 0, color: 'var(--accent-main)', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}
          >
            Read Guide &rarr;
          </button>
        </div>
      </div>

      {activeLesson && (
        <div
          onClick={() => setActiveLesson(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)', zIndex: 2500, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '18px', maxWidth: '520px', width: '100%', padding: '1.75rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>{activeLesson.badge}</span>
              <button type="button" onClick={() => setActiveLesson(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <h3 style={{ margin: '0 0 1rem 0', color: '#0f172a', fontWeight: 800 }}>{activeLesson.title}</h3>
            <p style={{ whiteSpace: 'pre-line', color: '#334155', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.96rem' }}>
              {activeLesson.content}
            </p>
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', background: '#059669', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </StaticPageLayout>
  );
};

export default Academy;
