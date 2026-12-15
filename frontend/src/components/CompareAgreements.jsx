import React, { useState, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { compareDocumentsApi } from '../api';
import './CompareAgreements.css';

const CompareAgreements = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [dragOverBox, setDragOverBox] = useState(0);

  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fileInput1 = useRef(null);
  const fileInput2 = useRef(null);

  const handleFileChange = (e, setFile) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleDrop = (e, setFile) => {
    e.preventDefault();
    setDragOverBox(0);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleCompare = async () => {
    if (!file1 || !file2) return;

    setIsComparing(true);
    setResult(null);
    setError(null);

    try {
      const data = await compareDocumentsApi(file1, file2);
      setResult(data.comparison);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to compare documents');
    } finally {
      setIsComparing(false);
    }
  };

  const formatLine = (line, idx) => {
    if (line.startsWith('### ')) {
      return <h3 key={idx} style={{ margin: '1.25rem 0 0.5rem', color: '#0f172a', fontSize: '1.2rem' }}>{line.replace('### ', '')}</h3>;
    }
    if (line.startsWith('#### ')) {
      return <h4 key={idx} style={{ margin: '1rem 0 0.4rem', color: '#047857', fontSize: '1.02rem' }}>{line.replace('#### ', '')}</h4>;
    }
    const parts = line.split('**').map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
    return <p key={idx} style={{ margin: '0.3rem 0', lineHeight: 1.6 }}>{parts}</p>;
  };

  const isReady = file1 && file2;

  return (
    <div className="compare-container animate-fade-in">
      <div className="compare-header">
        <h1>Compare agreements</h1>
        <p>Upload or drag &amp; drop two documents to compare clauses, statutory terms, and risks</p>
      </div>

      <div className="compare-upload-area">
        {/* Box 1 */}
        <div
          className="upload-box"
          onClick={() => fileInput1.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOverBox(1); }}
          onDragLeave={() => setDragOverBox(0)}
          onDrop={(e) => handleDrop(e, setFile1)}
          style={dragOverBox === 1 ? { borderColor: '#10b981', background: '#ecfdf5' } : undefined}
        >
          {file1 ? (
            <div className="file-selected">
              <div className="plus-icon" style={{ color: '#10b981' }}>✓</div>
              <div className="upload-text-main">{file1.name}</div>
              <div className="upload-text-sub">{(file1.size / 1024 / 1024).toFixed(2)} MB</div>
            </div>
          ) : (
            <>
              <div className="plus-icon">+</div>
              <div className="upload-text-main">Drag &amp; Drop Document 1</div>
              <div className="upload-text-sub">or browse files on your device</div>
            </>
          )}
          <input
            type="file"
            ref={fileInput1}
            onChange={(e) => handleFileChange(e, setFile1)}
            style={{ display: 'none' }}
            accept=".pdf,.txt,.csv,.docx"
          />
        </div>

        {/* Box 2 */}
        <div
          className="upload-box"
          onClick={() => fileInput2.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOverBox(2); }}
          onDragLeave={() => setDragOverBox(0)}
          onDrop={(e) => handleDrop(e, setFile2)}
          style={dragOverBox === 2 ? { borderColor: '#10b981', background: '#ecfdf5' } : undefined}
        >
          {file2 ? (
            <div className="file-selected">
              <div className="plus-icon" style={{ color: '#10b981' }}>✓</div>
              <div className="upload-text-main">{file2.name}</div>
              <div className="upload-text-sub">{(file2.size / 1024 / 1024).toFixed(2)} MB</div>
            </div>
          ) : (
            <>
              <div className="plus-icon">+</div>
              <div className="upload-text-main">Drag &amp; Drop Document 2</div>
              <div className="upload-text-sub">or browse files on your device</div>
            </>
          )}
          <input
            type="file"
            ref={fileInput2}
            onChange={(e) => handleFileChange(e, setFile2)}
            style={{ display: 'none' }}
            accept=".pdf,.txt,.csv,.docx"
          />
        </div>
      </div>

      <div className="supported-formats">
        Supported formats: PDF, TXT, CSV, DOCX (max 25MB per file)
      </div>

      <button
        className={`compare-btn ${isReady ? 'active' : ''}`}
        disabled={!isReady || isComparing}
        onClick={handleCompare}
      >
        {isComparing ? (
          <>
            <Loader2 className="spin-icon" size={18} style={{ marginRight: '8px' }} />
            Comparing...
          </>
        ) : 'Compare'}
      </button>

      {error && (
        <div style={{ marginTop: '1rem', color: '#ef4444', padding: '1rem', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: '2rem', textAlign: 'left', background: 'white', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
          <h2 style={{ marginTop: 0, marginBottom: '1rem', color: '#1e293b' }}>Comparison Results</h2>
          <div style={{ color: '#334155' }}>
            {result.split('\n').map((line, idx) => formatLine(line, idx))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareAgreements;
