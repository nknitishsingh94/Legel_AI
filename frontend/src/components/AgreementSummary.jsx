import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, ShieldAlert, Sparkles, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import { uploadAndAnalyzeDocument } from '../api';
import './AgreementSummary.css';

const AgreementSummary = () => {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setErrorMsg('');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setErrorMsg('');

    try {
      const data = await uploadAndAnalyzeDocument(file);
      setAnalysisData(data);
    } catch (err) {
      console.error('Agreement summary error:', err);
      setErrorMsg(err.message || 'Failed to analyze agreement. Please check backend connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysis = analysisData?.analysis || {};
  const keyClauses = Array.isArray(analysis.key_clauses) ? analysis.key_clauses : [];
  const risks = Array.isArray(analysis.risks) ? analysis.risks : [];
  const redFlags = Array.isArray(analysis.red_flags) ? analysis.red_flags : [];
  const suggestions = Array.isArray(analysis.suggestions) ? analysis.suggestions : [];

  return (
    <div className="summary-container animate-fade-in">
      {!analysisData ? (
        <div className="summary-upload-view">
          <div className="summary-header">
            <h1>Agreement Summary &amp; Statutory Audit</h1>
            <p>Upload a contract, lease, or legal agreement to extract key clauses, statutory references, and risks instantly.</p>
          </div>

          <div
            className="summary-dropzone"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            style={isDragging ? { borderColor: '#10b981', background: '#ecfdf5' } : undefined}
          >
            <div className="dropzone-content">
              {file ? (
                <>
                  <div className="dropzone-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
                    <CheckCircle size={32} />
                  </div>
                  <h3>{file.name}</h3>
                  <p>{(file.size / 1024 / 1024).toFixed(2)} MB • Ready for AI Audit</p>
                </>
              ) : (
                <>
                  <div className="dropzone-icon">
                    <UploadCloud size={32} />
                  </div>
                  <h3>Click to upload or drag and drop</h3>
                  <p>PDF, DOCX, TXT (Max. 25MB)</p>
                </>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: 'none' }}
              accept=".pdf,.doc,.docx,.txt,.csv"
            />
          </div>

          {errorMsg && (
            <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', borderRadius: '8px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontSize: '0.9rem' }}>
              {errorMsg}
            </div>
          )}

          <button
            className={`summary-analyze-btn ${file && !isAnalyzing ? 'active' : ''}`}
            disabled={!file || isAnalyzing}
            onClick={handleAnalyze}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {isAnalyzing ? (
              <><Loader2 size={18} className="spin-icon" /> Analyzing Legal Document...</>
            ) : (
              <><Sparkles size={18} /> Generate Real-Time Summary</>
            )}
          </button>
        </div>
      ) : (
        <div className="summary-results-view">
          <div className="results-header">
            <div>
              <h2>{analysisData.filename || file?.name}</h2>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                <span className="badge badge-success">Analysis Complete</span>
                {analysis.document_type && (
                  <span className="badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                    {analysis.document_type}
                  </span>
                )}
                {analysis.word_count > 0 && (
                  <span className="badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                    {analysis.word_count} Words
                  </span>
                )}
              </div>
            </div>
            <button
              className="btn-secondary"
              onClick={() => { setFile(null); setAnalysisData(null); setErrorMsg(''); }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={15} /> Upload Another
            </button>
          </div>

          <div className="results-grid">
            <div className="results-column">
              <div className="card">
                <h3>Executive Summary</h3>
                <p>{analysis.executive_summary || analysisData.text_snippet || 'Document parsed and reviewed for Indian statutory compliance.'}</p>
                {Array.isArray(analysis.statutes_detected) && analysis.statutes_detected.length > 0 && (
                  <div style={{ marginTop: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {analysis.statutes_detected.map((st, idx) => (
                      <span key={idx} style={{ fontSize: '0.75rem', fontWeight: 600, background: '#ecfdf5', color: '#047857', padding: '3px 9px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
                        {st}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3>Key Clauses Extracted</h3>
                <ul className="clause-list">
                  {keyClauses.length > 0 ? keyClauses.map((c, idx) => (
                    <li key={idx}>
                      <ChevronRight size={16} style={{ flexShrink: 0 }} />
                      <div>
                        <strong>{c.title}:</strong> {c.detail}
                      </div>
                    </li>
                  )) : (
                    <li>
                      <ChevronRight size={16} /> <span>Standard contractual obligations parsed.</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="results-column">
              <div className="card card-warning">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertTriangle size={18} color="#d97706" /> Identified Risks
                </h3>
                <ul className="risk-list">
                  {risks.map((risk, idx) => (
                    <li key={idx}>{risk}</li>
                  ))}
                </ul>
              </div>

              {redFlags.length > 0 && (
                <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#dc2626' }}>
                    <ShieldAlert size={18} /> Critical Red Flags
                  </h3>
                  <ul className="risk-list">
                    {redFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {suggestions.length > 0 && (
                <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
                  <h3 style={{ color: '#047857' }}>Advocate Recommendations</h3>
                  <ul className="clause-list">
                    {suggestions.map((sug, idx) => (
                      <li key={idx}>
                        <ChevronRight size={16} color="#10b981" style={{ flexShrink: 0 }} />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgreementSummary;
