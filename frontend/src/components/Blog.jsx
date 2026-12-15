import React, { useState } from 'react';
import StaticPageLayout from './StaticPageLayout';
import { PlayCircle, X } from 'lucide-react';

const allBlogs = [
  {
    id: 1,
    category: "Product Update",
    title: "Introducing Automated Case Summaries 2.0",
    readTime: "3 min read",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
    body: "Automated Case Summaries 2.0 parses multi-hundred-page High Court and Supreme Court PDFs, extracts ratio decidendi, flags risky contractual clauses, and maps legacy IPC/CrPC sections to BNS/BNSS 2023 automatically."
  },
  {
    id: 2,
    category: "Industry Insights",
    title: "How AI is Reshaping Indian Courts in 2026",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800",
    body: "From e-Filing 3.0 to digital evidence authentication under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023, Indian chambers are adopting AI research and Aadhaar eSign workflows at record pace."
  },
  {
    id: 3,
    category: "Legal Tech",
    title: "The Future of Independent Practitioners in India",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800",
    body: "Solo practitioners and boutique chambers now match Tier-1 firm research velocity using Wakalat AI's instant precedent retrieval, bilingual Hindi/English drafting studio, and docket tracker."
  },
  {
    id: 4,
    category: "Best Practices",
    title: "5 Prompts to Extract Perfect Contract Clauses",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
    body: "Learn how to instruct AI Legal Counsel to audit indemnity caps, liquidated damages under Section 74 Indian Contract Act, arbitration seat clauses, and non-compete enforceability."
  },
  {
    id: 5,
    category: "Case Study",
    title: "How Desai & Associates Cut Research Time by 80%",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=800",
    body: "By integrating Wakalat AI's Drafting Studio and Document Compare tool into their litigation pipeline, Desai & Associates reduced bail and injunction preparation turnaround from 2 days to under 45 minutes."
  },
  {
    id: 6,
    category: "Constitutional Law",
    title: "Revisiting the Basic Structure Doctrine with AI",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1589994965851-a8f479c573a9?auto=format&fit=crop&q=80&w=800",
    body: "A structured walkthrough of Kesavananda Bharati, Minerva Mills, and I.R. Coelho—showing how AI citation graphs trace constitutional jurisprudence across five decades."
  }
];

const Blog = (props) => {
  const [selectedBlog, setSelectedBlog] = useState(null);

  return (
    <StaticPageLayout title="Wakalat AI Blog" {...props}>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
        Insights on Legal Tech, AI, and the future of law practice in India.
      </p>

      <div className="articles-grid">
        {allBlogs.map((blog) => (
          <div
            key={blog.id}
            className="article-card"
            onClick={() => setSelectedBlog(blog)}
            style={{ cursor: 'pointer' }}
          >
            <div className="article-image-container">
              <img src={blog.image} alt={blog.title} className="article-image" />
              <div className="article-overlay">
                <PlayCircle size={48} color="#fff" strokeWidth={1.5} className="play-icon" />
                <span style={{ color: '#fff', fontWeight: 600, marginTop: '0.5rem', letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '0.9rem' }}>Read Article</span>
              </div>
            </div>
            <div className="article-content">
              <span className="article-category">{blog.category}</span>
              <h3 className="article-title" style={{ fontSize: '1.2rem' }}>{blog.title}</h3>
              <span className="article-meta">{blog.readTime}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedBlog && (
        <div
          onClick={() => setSelectedBlog(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)', zIndex: 2500, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '18px', maxWidth: '580px', width: '100%', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}
          >
            <img src={selectedBlog.image} alt={selectedBlog.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
            <div style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>{selectedBlog.category} • {selectedBlog.readTime}</span>
                <button type="button" onClick={() => setSelectedBlog(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>
              <h3 style={{ margin: '0 0 0.85rem 0', fontSize: '1.35rem', color: '#0f172a', fontWeight: 800 }}>{selectedBlog.title}</h3>
              <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: '1.25rem' }}>{selectedBlog.body}</p>
              <button type="button" onClick={() => setSelectedBlog(null)} style={{ padding: '0.65rem 1.25rem', borderRadius: '10px', border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </StaticPageLayout>
  );
};

export default Blog;
