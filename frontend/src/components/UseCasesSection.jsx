import React, { useState } from 'react';
import { Scale, Briefcase, ShieldAlert, Users, Building, FileText, ChevronRight, X, ArrowRight } from 'lucide-react';

const useCases = [
  {
    id: 1,
    title: "Corporate & M&A",
    icon: <Briefcase size={32} />,
    description: "Analyze complex Mergers & Acquisitions contracts. Wakalat AI instantly extracts termination clauses, indemnity limits, and regulatory compliance risks across thousands of pages.",
    color: "#3b82f6",
    sampleTitle: "Indemnity & Liability Risk Audit",
    samplePrompt: "Audit our Master Services Agreement for uncapped indemnity, non-compete enforceability under Section 27 Indian Contract Act, and Delhi Arbitration seat.",
    targetTab: "summary"
  },
  {
    id: 2,
    title: "Criminal Defense",
    icon: <ShieldAlert size={32} />,
    description: "Draft airtight bail applications in seconds. The AI automatically finds the latest Supreme Court and High Court precedents relevant to the specific sections of the BNS/IPC invoked.",
    color: "#ef4444",
    sampleTitle: "Anticipatory Bail (Section 482 BNSS)",
    samplePrompt: "Draft an Anticipatory Bail Petition under Section 482 BNSS 2023 citing Satender Kumar Antil v. CBI and Sushila Aggarwal guidelines.",
    targetTab: "drafting"
  },
  {
    id: 3,
    title: "Family Law",
    icon: <Users size={32} />,
    description: "Navigate sensitive divorce, alimony, and custody disputes. Wakalat AI helps draft mutually agreeable settlement terms based on recent Family Court judgements.",
    color: "#ec4899",
    sampleTitle: "Mutual Consent Petition (Sec 13B HMA)",
    samplePrompt: "Prepare a First Motion Mutual Consent Divorce petition under Section 13B Hindu Marriage Act with permanent alimony settlement terms.",
    targetTab: "drafting"
  },
  {
    id: 4,
    title: "Property & Real Estate",
    icon: <Building size={32} />,
    description: "Automate title searches and lease agreement reviews. Identify hidden liabilities or non-standard clauses in commercial real estate contracts before signing.",
    color: "#10b981",
    sampleTitle: "Commercial Lease & Eviction Notice",
    samplePrompt: "Draft a 15-day statutory Tenant Eviction Notice under Section 106 Transfer of Property Act and BNS Section 329 trespass warning.",
    targetTab: "create"
  },
  {
    id: 5,
    title: "Civil Litigation",
    icon: <Scale size={32} />,
    description: "Prepare comprehensive written statements and counter-claims. Upload the plaintiff's notice and let Wakalat AI draft a point-by-point legal rebuttal.",
    color: "#f59e0b",
    sampleTitle: "Order XXXVII CPC Summary Recovery Suit",
    samplePrompt: "Generate a Legal Demand Notice & Civil Plaint under Order VII / Order XXXVII CPC for ₹12,50,000 unpaid commercial invoice with 18% interest.",
    targetTab: "drafting"
  },
  {
    id: 6,
    title: "Intellectual Property",
    icon: <FileText size={32} />,
    description: "Cross-reference patent claims and trademark infringement cases globally. Draft cease and desist notices tailored precisely to Indian IP law.",
    color: "#8b5cf6",
    sampleTitle: "Mutual NDA & IP Assignment Deed",
    samplePrompt: "Create a binding Mutual NDA with strict work-for-hire IP ownership under Copyright Act Sec 17(c) and IT Act Sec 72A protection.",
    targetTab: "create"
  }
];

const UseCasesSection = ({ onGetStarted }) => {
  const [activeCase, setActiveCase] = useState(null);
  const [selectedExample, setSelectedExample] = useState(null);

  return (
    <section id="use-cases" className="use-cases-section">
      <div className="use-cases-container">
        <div className="use-cases-header">
          <h2 className="use-cases-main-title">
            <span className="use-cases-title-bold">Specialized Solutions for</span>
            <span className="use-cases-title-gold">Every Practice Area.</span>
          </h2>
          <p>
            From high-stakes corporate mergers to individual criminal defense, Wakalat AI adapts to the unique demands of your specific legal field.
          </p>
        </div>

        <div className="use-cases-grid">
          {useCases.map((uc) => (
            <div
              key={uc.id}
              className={`use-case-card ${activeCase === uc.id ? 'active' : ''}`}
              onMouseEnter={() => setActiveCase(uc.id)}
              onMouseLeave={() => setActiveCase(null)}
              onClick={() => setSelectedExample(uc)}
              style={{ '--hover-color': uc.color, cursor: 'pointer' }}
            >
              <div className="use-case-icon-wrapper">
                {uc.icon}
              </div>
              <h3 className="use-case-title">{uc.title}</h3>
              <p className="use-case-desc">{uc.description}</p>

              <div className="use-case-action">
                <span>See Example</span>
                <ChevronRight size={16} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Practice Area Example Modal */}
      {selectedExample && (
        <div
          onClick={() => setSelectedExample(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)', zIndex: 2500, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in"
            style={{
              background: '#fff', borderRadius: '20px', maxWidth: '560px', width: '100%',
              padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
              border: '1px solid #e2e8f0'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: selectedExample.color, background: '#f8fafc', padding: '4px 10px', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
                {selectedExample.title}
              </span>
              <button
                type="button"
                onClick={() => setSelectedExample(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.4rem', color: '#0f172a', fontWeight: 800 }}>
              {selectedExample.sampleTitle}
            </h3>
            <p style={{ color: '#475569', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              {selectedExample.description}
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', marginBottom: '4px', textTransform: 'uppercase' }}>
                Sample Chambers Workflow
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#1e293b', fontStyle: 'italic', lineHeight: 1.5 }}>
                &ldquo;{selectedExample.samplePrompt}&rdquo;
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setSelectedExample(null)}
                style={{ padding: '0.65rem 1.1rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: 600, cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const tab = selectedExample.targetTab;
                  setSelectedExample(null);
                  if (onGetStarted) onGetStarted(tab);
                }}
                style={{ padding: '0.65rem 1.25rem', borderRadius: '10px', border: 'none', background: '#059669', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                Try in Chambers <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default UseCasesSection;
