// Unified Frontend API connector for Wakalat AI backend
export const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://${host}:8000/api`;
    }
  }
  return import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
};

export const API_BASE_URL = getApiBaseUrl();

export const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Login failed');
  }
  return data;
};

export const signup = async (email, password, fullName) => {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, fullName }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Signup failed');
  }
  return data;
};

export const sendChatMessage = async (message, extra = {}) => {
  const response = await fetch(`${API_BASE_URL}/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, ...extra }),
  });
  if (!response.ok) {
    throw new Error('Chat request failed');
  }
  return await response.json();
};

export const uploadAndAnalyzeDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch(`${API_BASE_URL}/document/upload`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to analyze document');
  }
  return data;
};

export const compareDocumentsApi = async (file1, file2) => {
  const formData = new FormData();
  formData.append('file1', file1);
  formData.append('file2', file2);
  const response = await fetch(`${API_BASE_URL}/document/compare`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to compare documents');
  }
  return data;
};

export const submitDemoLead = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/leads/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.detail || 'Failed to submit demo request');
  }
  return data;
};

export const saveUserProfile = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.detail || 'Failed to save profile');
  }
  return data;
};

export const fetchUserProfile = async (email) => {
  if (!email) return null;
  const response = await fetch(`${API_BASE_URL}/profile?email=${encodeURIComponent(email)}`);
  if (!response.ok) return null;
  const data = await response.json().catch(() => ({}));
  return data.profile || null;
};

export const createEsignRequests = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/esign/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.detail || 'Failed to create eSign requests');
  }
  return data;
};

// ---- Document Management APIs ----

export const saveDocumentToWorkspace = async ({ title, content, status = 'Draft', userId, userEmail }) => {
  const response = await fetch(`${API_BASE_URL}/documents/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content, status, userId, userEmail }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.detail || 'Failed to save document to database');
  }
  return data;
};

export const fetchWorkspaceDocuments = async (userId) => {
  const url = userId ? `${API_BASE_URL}/documents?userId=${encodeURIComponent(userId)}` : `${API_BASE_URL}/documents`;
  const response = await fetch(url);
  return await response.json();
};

export const deleteWorkspaceDocument = async (id) => {
  const response = await fetch(`${API_BASE_URL}/documents/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return await response.json();
};

// ---- Workspace Uploaded Files APIs ----

export const fetchWorkspaceFilesApi = async (userId) => {
  const url = userId ? `${API_BASE_URL}/workspace-files?userId=${encodeURIComponent(userId)}` : `${API_BASE_URL}/workspace-files`;
  const response = await fetch(url);
  return await response.json();
};

export const uploadWorkspaceFileApi = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/workspace-files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await response.json();
};

export const downloadWorkspaceFileApi = async (id) => {
  const response = await fetch(`${API_BASE_URL}/workspace-files/${encodeURIComponent(id)}/download`);
  return await response.json();
};

export const deleteWorkspaceFileApi = async (id) => {
  const response = await fetch(`${API_BASE_URL}/workspace-files/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return await response.json();
};
