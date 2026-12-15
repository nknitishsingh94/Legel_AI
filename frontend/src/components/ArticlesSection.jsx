import React, { useState } from 'react';
import { ArrowRight, PlayCircle, X, BookOpen } from 'lucide-react';

const articles = [
  {
    id: 1,
    category: "Constitutional Law",
    title: "Kesavananda Bharati v. State of Kerala: The Basic Structure Doctrine",
    readTime: "Landmark Judgement",
    citation: "(1973) 4 SCC 225 • 13-Judge Constitution Bench",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=800",
    summary: "The Supreme Court of India held by a 7:6 majority that while Parliament has wide powers to amend the Constitution under Article 368, it cannot alter or destroy the 'Basic Structure' or essential features of the Constitution—including supremacy of the Constitution, rule of law, judicial review, and secularism."
  },
  {
    id: 2,
    category: "Fundamental Rights",
    title: "Maneka Gandhi v. Union of India: Expansion of Article 21",
    readTime: "Supreme Court Analysis",
    citation: "AIR 1978 SC 597 • 7-Judge Bench",
    image: "https://images.unsplash.com/photo-1436450412740-6b988f486c6b?auto=format&fit=crop&q=80&w=800",
    summary: "Expanded the scope of Article 21 ('Life and Personal Liberty') by establishing that any 'procedure established by law' must be fair, just, and reasonable—not arbitrary or oppressive—creating the Golden Triangle connecting Articles 14, 19, and 21."
  },
  {
    id: 3,
    category: "Corporate Law",
    title: "Tata Consultancy Services v. Cyrus Mistry: Oppression and Mismanagement",
    readTime: "Tribunal Case Study",
    citation: "(2021) 9 SCC 449 • Corporate Governance",
    image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=800",
    summary: "Analyzes Sections 241–242 of the Companies Act, 2013 regarding minority shareholder rights, board removal powers, and the threshold required to prove oppression and mismanagement in Indian corporate law."
  }
];

const ArticlesSection = ({ onNavigate }) => {
  const [activeArticle, setActiveArticle] = useState(null);

  return (
    <section id="learn" className="articles-section">
      <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div className="articles-header">
          <div>
            <h2 style={{ fontSize: '2.5rem', lineHeight: 1.15, letterSpacing: '-0.03em', margin: 0 }}>
              <span style={{ fontWeight: 800, color: '#1f2937' }}>Featured Case </span>
              <span style={{ fontWeight: 400, color: 'var(--accent-main, #10b981)' }}>Studies.</span>
            </h2>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>
              Deep dive into landmark judgements and case analyses.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('blog')}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: 'none', background: 'transparent', color: 'var(--accent-main, #10b981)', fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer', padding: 0 }}
          >
            <span>View all cases</span> <ArrowRight size={18} />
          </button>
        </div>

        <div className="articles-grid">
          {articles.map((article) => (
            <div
              key={article.id}
              className="article-card"
              onClick={() => setActiveArticle(article)}
              style={{ cursor: 'pointer' }}
            >
              <div className="article-image-container">
                <img src={article.image} alt={article.title} className="article-image" />
                <div className="article-overlay">
                  <PlayCircle size={48} color="#fff" strokeWidth={1.5} className="play-icon" />
                  <span style={{ color: '#fff', fontWeight: 600, marginTop: '0.5rem', letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '0.9rem' }}>Read Article</span>
                </div>
              </div>
              <div className="article-content">
                <span className="article-category">{article.category}</span>
                <h3 className="article-title">{article.title}</h3>
                <span className="article-meta">{article.readTime}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          onClick={() => setActiveArticle(null)}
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
              background: '#fff', borderRadius: '20px', maxWidth: '620px', width: '100%',
              overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
            }}
          >
            <img src={activeArticle.image} alt={activeArticle.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
            <div style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
                  {activeArticle.category} • {activeArticle.readTime}
                </span>
                <button type="button" onClick={() => setActiveArticle(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.35rem', color: '#0f172a', fontWeight: 800 }}>{activeArticle.title}</h3>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={14} /> {activeArticle.citation}
              </div>
              <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: '1.5rem' }}>{activeArticle.summary}</p>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                style={{ padding: '0.65rem 1.25rem', borderRadius: '10px', border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                Close Case Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ArticlesSection;
