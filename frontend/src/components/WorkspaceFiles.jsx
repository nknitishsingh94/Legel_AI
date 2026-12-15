import React, { useState, useEffect, useRef } from 'react';
import { FileText, File, FilePlus, Download, Trash2, Search, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabase';
import {
  fetchWorkspaceDocuments,
  deleteWorkspaceDocument,
  fetchWorkspaceFilesApi,
  uploadWorkspaceFileApi,
  downloadWorkspaceFileApi,
  deleteWorkspaceFileApi
} from '../api';
import LegalEsignModal from './LegalEsignModal';
import './WorkspaceFiles.css';

const LOCAL_UPLOADED_FILES_KEY = 'vakeel_uploaded_files_backup';

const WorkspaceFiles = ({ user, onNavigate }) => {
  const [files, setFiles] = useState([]);
  const [generatedDocs, setGeneratedDocs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const fileInputRef = useRef(null);

  const showNotice = (msg) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3000);
  };

  const fetchData = async () => {
    // 1. Fetch generated agreements & drafts via backend API + local backups
    try {
      const data = await fetchWorkspaceDocuments(user?.id);
      if (data && data.success && Array.isArray(data.documents)) {
        const localBackups = JSON.parse(localStorage.getItem('vakeel_drafts_backup') || '[]');
        const existingIds = new Set(data.documents.map(d => d.id));
        const merged = [...data.documents];
        for (const loc of localBackups) {
          if (!existingIds.has(loc.id)) merged.push(loc);
        }
        setGeneratedDocs(merged);
      } else {
        throw new Error('API returned invalid format');
      }
    } catch (e) {
      let docs = [];
      if (user) {
        try {
          const { data: docData } = await supabase
            .from('documents')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
          if (docData) docs = docData;
        } catch {}
      }
      const localBackups = JSON.parse(localStorage.getItem('vakeel_drafts_backup') || '[]');
      const combined = [...docs];
      const existing = new Set(combined.map(d => d.id));
      for (const loc of localBackups) {
        if (!existing.has(loc.id)) combined.push(loc);
      }
      setGeneratedDocs(combined);
    }

    // 2. Fetch uploaded workspace files from backend + Supabase + localStorage
    let mergedFiles = [];
    try {
      const res = await fetchWorkspaceFilesApi(user?.id);
      if (res?.success && Array.isArray(res.files)) {
        mergedFiles = res.files;
      }
    } catch {}

    if (user && mergedFiles.length === 0) {
      try {
        const { data: fileData } = await supabase
          .from('workspace_files')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (fileData) mergedFiles = fileData;
      } catch {}
    }

    try {
      const localFiles = JSON.parse(localStorage.getItem(LOCAL_UPLOADED_FILES_KEY) || '[]');
      const existingIds = new Set(mergedFiles.map(f => f.id));
      for (const lf of localFiles) {
        if (!existingIds.has(lf.id)) mergedFiles.push(lf);
      }
    } catch {}

    setFiles(mergedFiles);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleDeleteDoc = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document from Workspace Files?')) return;
    try {
      await deleteWorkspaceDocument(id);
    } catch {
      try {
        await supabase.from('documents').delete().eq('id', id);
      } catch {}
    }
    try {
      const localBackups = JSON.parse(localStorage.getItem('vakeel_drafts_backup') || '[]');
      localStorage.setItem('vakeel_drafts_backup', JSON.stringify(localBackups.filter(d => d.id !== id)));
    } catch {}
    setGeneratedDocs(prev => prev.filter(d => d.id !== id));
    showNotice('Document deleted.');
  };

  const handleDownloadDoc = (doc) => {
    if (!doc || !doc.content) return;
    const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(doc.title || 'document').replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const readFileAsDataUrl = (file) => new Promise((resolve) => {
    if (file.size > 4 * 1024 * 1024) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  const handleFileChange = async (e) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    const contentBase64 = await readFileAsDataUrl(uploadedFile);
    const newFile = {
      id: `wf_${Date.now()}`,
      user_id: user?.id || 'guest',
      name: uploadedFile.name,
      size: `${Math.max(0.01, uploadedFile.size / (1024 * 1024)).toFixed(2)} MB`,
      date: new Date().toISOString().split('T')[0],
      type: uploadedFile.name.split('.').pop().toLowerCase(),
      mimeType: uploadedFile.type || 'application/octet-stream',
      contentBase64
    };

    try {
      await uploadWorkspaceFileApi({ ...newFile, userId: newFile.user_id });
    } catch {}

    if (user) {
      try {
        const { contentBase64: _, mimeType: __, ...sbMeta } = newFile;
        await supabase.from('workspace_files').insert([sbMeta]);
      } catch {}
    }

    try {
      const localFiles = JSON.parse(localStorage.getItem(LOCAL_UPLOADED_FILES_KEY) || '[]');
      localStorage.setItem(LOCAL_UPLOADED_FILES_KEY, JSON.stringify([newFile, ...localFiles.slice(0, 20)]));
    } catch {}

    setFiles(prev => [newFile, ...prev]);
    e.target.value = '';
    showNotice(`Uploaded "${uploadedFile.name}" successfully.`);
  };

  const handleDownloadUploadedFile = async (file) => {
    let dataUrl = file.contentBase64;
    if (!dataUrl) {
      try {
        const localFiles = JSON.parse(localStorage.getItem(LOCAL_UPLOADED_FILES_KEY) || '[]');
        const found = localFiles.find(f => f.id === file.id);
        if (found?.contentBase64) dataUrl = found.contentBase64;
      } catch {}
    }
    if (!dataUrl) {
      try {
        const res = await downloadWorkspaceFileApi(file.id);
        if (res?.success && res.file?.contentBase64) {
          dataUrl = res.file.contentBase64;
        }
      } catch {}
    }

    const link = document.createElement('a');
    if (dataUrl) {
      link.href = dataUrl;
    } else {
      const fallbackBlob = new Blob([`Wakalat AI File Record\nName: ${file.name}\nSize: ${file.size}\nDate: ${file.date}`], { type: 'text/plain;charset=utf-8' });
      link.href = URL.createObjectURL(fallbackBlob);
    }
    link.download = file.name || 'workspace-file';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id) => {
    try {
      await deleteWorkspaceFileApi(id);
    } catch {}
    try {
      await supabase.from('workspace_files').delete().eq('id', id);
    } catch {}
    try {
      const localFiles = JSON.parse(localStorage.getItem(LOCAL_UPLOADED_FILES_KEY) || '[]');
      localStorage.setItem(LOCAL_UPLOADED_FILES_KEY, JSON.stringify(localFiles.filter(f => f.id !== id)));
    } catch {}
    setFiles(prev => prev.filter(f => f.id !== id));
    showNotice('File removed.');
  };

  const q = searchQuery.toLowerCase().trim();
  const filteredFiles = files.filter(f => (f.name || '').toLowerCase().includes(q));
  const filteredGeneratedDocs = generatedDocs.filter(d => (d.title || '').toLowerCase().includes(q) || (d.status || '').toLowerCase().includes(q));

  const [showSignModal, setShowSignModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const openSignModal = (doc) => {
    setSelectedDoc(doc);
    setShowSignModal(true);
  };

  return (
    <div className="workspace-files-container animate-fade-in" style={{ padding: '1rem 1.75rem 3rem' }}>
      {statusNotice && (
        <div style={{ marginBottom: '1rem', padding: '0.7rem 1rem', borderRadius: '8px', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontWeight: 600, fontSize: '0.88rem' }}>
          {statusNotice}
        </div>
      )}

      <div className="wf-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="wf-search" style={{ flex: 1, maxWidth: '380px' }}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Search documents and files by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <button className="wf-upload-btn" onClick={handleUploadClick}>
          <FilePlus size={17} />
          <span>Upload File</span>
        </button>
      </div>

      <div className="wf-table-container">
        <table className="wf-table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Size</th>
              <th>Date Added</th>
              <th className="wf-actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredFiles.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                  No files found. Click &quot;Upload File&quot; to add one.
                </td>
              </tr>
            ) : (
              filteredFiles.map(file => (
                <tr key={file.id}>
                  <td>
                    <div className="wf-file-name">
                      {file.type === 'pdf' ? <FileText size={18} className="wf-icon-pdf" /> : <File size={18} className="wf-icon-doc" />}
                      <span>{file.name}</span>
                    </div>
                  </td>
                  <td>{file.size}</td>
                  <td>{file.date}</td>
                  <td>
                    <div className="wf-actions">
                      <button
                        className="icon-btn-small"
                        title="Download File"
                        onClick={() => handleDownloadUploadedFile(file)}
                      >
                        <Download size={16} />
                      </button>
                      <button
                        className="icon-btn-small wf-danger"
                        title="Delete File"
                        onClick={() => handleDelete(file.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="wf-header" style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Generated Agreements &amp; Drafts</h2>
          <p>Contracts and court petitions drafted using Wakalat AI.</p>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('create')}
            style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
          >
            + New Agreement
          </button>
        )}
      </div>

      <div className="wf-table-container">
        <table className="wf-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Date Created</th>
              <th className="wf-actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredGeneratedDocs.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                  No agreements match your search. Go to &quot;Create agreement&quot; or &quot;Drafting&quot; to create one.
                </td>
              </tr>
            ) : (
              filteredGeneratedDocs.map(doc => (
                <tr key={doc.id}>
                  <td>
                    <div className="wf-file-name">
                      <FileText size={18} className="wf-icon-doc" />
                      <span>{doc.title}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px', borderRadius: '4px', fontSize: '12px',
                      background: doc.status === 'Draft' ? '#f1f5f9' : '#dcfce3',
                      color: doc.status === 'Draft' ? '#64748b' : '#16a34a'
                    }}>
                      {doc.status}
                    </span>
                  </td>
                  <td>{new Date(doc.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="wf-actions">
                      <button
                        className="icon-btn-small"
                        title="Download Document"
                        onClick={() => handleDownloadDoc(doc)}
                      >
                        <Download size={15} />
                      </button>
                      <button
                        className="icon-btn-small wf-danger"
                        title="Delete Document"
                        onClick={() => handleDeleteDoc(doc.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                      {doc.status !== 'Signed' && (
                        <button
                          className="icon-btn-small"
                          title="Send for Multi-Party Legal e-Sign"
                          style={{
                            background: '#059669',
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                            transition: 'all 0.15s ease'
                          }}
                          onClick={() => openSignModal(doc)}
                        >
                          <ShieldCheck size={14} /> Send e-Sign
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showSignModal && selectedDoc && (
        <LegalEsignModal
          isOpen={showSignModal}
          onClose={() => {
            setShowSignModal(false);
            setSelectedDoc(null);
          }}
          document={selectedDoc}
          user={user}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
};

export default WorkspaceFiles;
