/**
 * Persistent Local JSON + In-Memory Store
 * Provides reliable fallback storage when Supabase is paused, unreachable, or unconfigured.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

const DEFAULT_DATA = {
  documents: [
    {
      id: 'doc_sample_nda_01',
      user_id: 'ed39788f-a637-414d-a129-5f3da3e7672e',
      title: 'Mutual NDA - Apex Innovations Pvt. Ltd. & Nexus Corp',
      content: `MUTUAL NON-DISCLOSURE AGREEMENT\nEXECUTED UNDER THE INDIAN CONTRACT ACT, 1872\n\n1. CONFIDENTIALITY OBLIGATIONS\nBoth parties agree to hold all proprietary technical, financial, and client information in strict confidence for a period of 3 years.\n\n2. DISPUTE RESOLUTION\nAll disputes shall be resolved via arbitration in New Delhi under the Arbitration and Conciliation Act, 1996.\n\n3. ELECTRONIC EXECUTION\nRecognized under Section 3A & 10A of the Information Technology Act, 2000 and Section 63 of Bharatiya Sakshya Adhiniyam, 2023.`,
      status: 'Draft',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  workspace_files: [],
  signatures: [],
  audit_logs: [],
  leads: [],
  feedbacks: [
    {
      id: 'fb_1',
      name: 'Adv. Rajesh Kumar',
      role: 'Senior Partner, Delhi High Court',
      text: 'Wakalat AI has completely transformed how our chamber operates. What used to take hours of manual research is now done in seconds.',
      rating: 5,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString()
    },
    {
      id: 'fb_2',
      name: 'Adv. Priya Sharma',
      role: 'Independent Practitioner',
      text: 'As a solo practitioner, Wakalat AI is like having a brilliant associate available 24/7. The BNS/BNSS drafting studio is a game-changer.',
      rating: 5,
      created_at: new Date(Date.now() - 86400000 * 3).toISOString()
    }
  ],
  profiles: {},
  stats: {
    docs_analyzed: 1420,
    hours_saved: 418.5
  }
};

let memoryStore = null;

function loadStore() {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      memoryStore = { ...DEFAULT_DATA, ...parsed };
      return memoryStore;
    }
  } catch (e) {
    console.warn('localStore read fallback to memory:', e.message);
  }
  memoryStore = JSON.parse(JSON.stringify(DEFAULT_DATA));
  saveStore(memoryStore);
  return memoryStore;
}

function saveStore(data) {
  memoryStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    // Read-only filesystem (e.g. Vercel serverless) — keep in memoryStore safely
  }
}

module.exports = {
  loadStore,
  saveStore
};
