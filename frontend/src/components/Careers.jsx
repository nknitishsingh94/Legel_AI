import React, { useState } from 'react';
import StaticPageLayout from './StaticPageLayout';
import { CheckCircle2, X } from 'lucide-react';

const Careers = (props) => {
  const [applyingRole, setApplyingRole] = useState(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [appliedRoles, setAppliedRoles] = useState({});

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (!applicantName || !applicantEmail || !applyingRole) return;
    setAppliedRoles(prev => ({ ...prev, [applyingRole]: true }));
    setApplyingRole(null);
    setApplicantName('');
    setApplicantEmail('');
  };

  const jobs = [
    { title: 'Senior Full Stack Engineer', meta: 'Engineering • Remote (India)' },
    { title: 'Legal AI Data Specialist', meta: 'Product • New Delhi' }
  ];

  return (
    <StaticPageLayout title="Careers at Wakalat AI" {...props}>
      <p style={{ fontSize: '1.25rem', color: 'var(--accent-main)', fontWeight: 600, marginBottom: '2rem' }}>
        Join the team that is redefining legal research in India.
      </p>

      <p style={{ marginBottom: '1.5rem' }}>
        At Wakalat AI, we are building the next-generation operating system for legal professionals. We are always looking for passionate engineers, legal researchers, and product designers to join our mission.
      </p>

      <h3 style={{ fontSize: '1.5rem', color: '#111827', marginTop: '2.5rem', marginBottom: '1rem', fontWeight: 700 }}>Open Positions</h3>

      {jobs.map((job) => (
        <div key={job.title} style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h4 style={{ fontSize: '1.2rem', color: '#111827', fontWeight: 700, margin: 0 }}>{job.title}</h4>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{job.meta}</span>
          </div>
          {appliedRoles[job.title] ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#059669', fontWeight: 700, fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} /> Applied
            </span>
          ) : (
            <button type="button" className="nav-btn-signin" onClick={() => setApplyingRole(job.title)}>
              Apply
            </button>
          )}
        </div>
      ))}

      {applyingRole && (
        <div
          onClick={() => setApplyingRole(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)', zIndex: 2500, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.75rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 800 }}>Apply: {applyingRole}</h3>
              <button type="button" onClick={() => setApplyingRole(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '0.75rem', fontWeight: 700 }}>
                Submit Application
              </button>
            </form>
          </div>
        </div>
      )}
    </StaticPageLayout>
  );
};

export default Careers;
