/**
 * Wakalat AI - Indian Legal Document Analyzer & Comparison Engine
 * Performs deterministic structural, statutory, risk, and redline comparison
 * on uploaded PDF, TXT, DOCX, or CSV legal documents.
 */

const CLAUSE_CHECKS = [
  {
    key: 'confidentiality',
    label: 'Confidentiality / Non-Disclosure',
    regex: /\b(confidential|non-disclosure|nda|proprietary|trade secret|गोपनीयता)\b/i,
    riskIfMissing: 'No explicit Confidentiality or Non-Disclosure clause detected; proprietary data may lack contractual protection.'
  },
  {
    key: 'indemnity',
    label: 'Indemnification & Liability Cap',
    regex: /\b(indemnif|liability|limitation of liability|hold harmless|damages|क्षतिपूर्ति)\b/i,
    riskIfMissing: 'No explicit Limitation of Liability or Indemnity cap clause found — exposes parties to uncapped damages.'
  },
  {
    key: 'termination',
    label: 'Termination & Notice Period',
    regex: /\b(terminat|notice period|cure period|breach|समाप्ति|नोटिस)\b/i,
    riskIfMissing: 'Missing clear Termination / Cure Period clause; exit rights may be disputed.'
  },
  {
    key: 'arbitration',
    label: 'Dispute Resolution / Arbitration',
    regex: /\b(arbitrat|dispute resolution|jurisdiction|governing law|court|मध्यस्थता|क्षेत्राधिकार)\b/i,
    riskIfMissing: 'No Arbitration or Governing Jurisdiction clause found under Arbitration & Conciliation Act, 1996.'
  },
  {
    key: 'ip',
    label: 'Intellectual Property Rights',
    regex: /\b(intellectual property|copyright|patent|trademark|ownership|work for hire|बौद्धिक संपदा)\b/i,
    riskIfMissing: 'Intellectual Property ownership and assignment rights are not explicitly defined.'
  },
  {
    key: 'force_majeure',
    label: 'Force Majeure',
    regex: /\b(force majeure|act of god|unforeseen)\b/i,
    riskIfMissing: 'Force Majeure clause absent; performance relief during statutory or natural disruptions is unclear.'
  }
];

function cleanLines(text) {
  return (text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
}

function extractSentences(text) {
  return (text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?।])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 20);
}

function detectDocumentType(text, filename = '') {
  const combined = `${filename} ${text}`.toLowerCase();
  if (/non-disclosure|nda|confidentiality/.test(combined)) return 'Non-Disclosure Agreement (NDA)';
  if (/lease|tenancy|rent|landlord|lessee|lessor/.test(combined)) return 'Lease / Tenancy Agreement';
  if (/employment|appointment|salary|probation|employee/.test(combined)) return 'Employment & Service Contract';
  if (/bail|anticipatory|bnss|crpc|fir|sessions/.test(combined)) return 'Criminal / Bail Pleading';
  if (/cheque|138|negotiable|dishonour/.test(combined)) return 'Section 138 NI Act Legal Notice';
  if (/partnership|llp|partner/.test(combined)) return 'Partnership / LLP Deed';
  if (/service|vendor|sla|consultancy|master service/.test(combined)) return 'Service / Vendor Agreement';
  if (/loan|promissory|borrower|lender/.test(combined)) return 'Loan / Financial Agreement';
  return 'Legal Instrument / Agreement';
}

function analyzeLegalDocument(text, filename = 'document') {
  const safeText = (text || '').trim();
  const lines = cleanLines(safeText);
  const words = safeText ? safeText.split(/\s+/).filter(Boolean) : [];
  const docType = detectDocumentType(safeText, filename);

  const risks = [];
  const red_flags = [];
  const suggestions = [];
  const key_clauses = [];

  // Detect statutory references
  const statutes = [];
  if (/contract act|1872/i.test(safeText)) statutes.push('Indian Contract Act, 1872');
  if (/bns|bharatiya nyaya sanhita/i.test(safeText)) statutes.push('Bharatiya Nyaya Sanhita (BNS), 2023');
  if (/bnss|nagarik suraksha/i.test(safeText)) statutes.push('Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023');
  if (/bsa|sakshya|65b|section 63/i.test(safeText)) statutes.push('Bharatiya Sakshya Adhiniyam (BSA), 2023');
  if (/arbitration|1996/i.test(safeText)) statutes.push('Arbitration & Conciliation Act, 1996');
  if (/138|negotiable instruments/i.test(safeText)) statutes.push('Negotiable Instruments Act, 1881');
  if (/it act|information technology|3a|10a/i.test(safeText)) statutes.push('Information Technology Act, 2000');
  if (/stamp act/i.test(safeText)) statutes.push('Indian Stamp Act, 1899');

  // Check clauses
  for (const check of CLAUSE_CHECKS) {
    if (check.regex.test(safeText)) {
      const matchingLine = lines.find(l => check.regex.test(l) && l.length > 25) || `${check.label} clause is incorporated in the text.`;
      key_clauses.push({
        title: check.label,
        detail: matchingLine.length > 180 ? matchingLine.substring(0, 177) + '...' : matchingLine
      });
    } else {
      risks.push(check.riskIfMissing);
    }
  }

  // Red flags detection
  if (/unlimited liability|sole discretion|without notice|irrevocable|waives all rights|forfeit/i.test(safeText)) {
    red_flags.push('One-sided obligation detected ("sole discretion", "without notice", "unlimited liability", or "waives all rights").');
  }
  if (/ipc\s*\d+|cr\.?p\.?c\.?\s*\d+|evidence act/i.test(safeText) && !/bns|bnss|bsa/i.test(safeText)) {
    red_flags.push('Legacy criminal code citation (IPC/CrPC/IEA) detected without updated BNS / BNSS / BSA 2023 mapping.');
  }
  if (/penalty|liquidated damages|₹|rs\.?|inr/i.test(safeText)) {
    const amtMatch = safeText.match(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?/i);
    if (amtMatch) {
      key_clauses.push({
        title: 'Monetary Consideration / Exposure',
        detail: `Referenced financial figure: ${amtMatch[0]} (verify stamp duty & Section 74 Indian Contract Act reasonableness).`
      });
    }
  }
  if (!/witness|attest|signatory|signature|executed/i.test(safeText)) {
    red_flags.push('Execution / Witness attestation block appears missing or incomplete.');
  }
  if (words.length < 40) {
    red_flags.push('Document text extracted is very brief (under 40 words) — if scanned PDF, ensure OCR text layer is embedded.');
  }

  // Suggestions
  if (statutes.length === 0) {
    suggestions.push('Explicitly specify Governing Law (Laws of Republic of India) and territorial court jurisdiction.');
  }
  if (!/arbitrat/i.test(safeText)) {
    suggestions.push('Insert an Arbitration clause designating seat/venue under the Arbitration & Conciliation Act, 1996.');
  }
  if (!/63|bsa|10a|it act/i.test(safeText)) {
    suggestions.push('Add an Electronic Execution & BSA 2023 Section 63 admissibility clause if signing digitally.');
  }
  if (!/stamp/i.test(safeText)) {
    suggestions.push('Verify state-specific non-judicial e-Stamp Duty compliance under the Indian Stamp Act, 1899.');
  }
  suggestions.push('Cross-verify party legal names, CIN/PAN/Aadhaar identifiers, and authorized signatory authority prior to execution.');

  const firstSentences = extractSentences(safeText).slice(0, 2).join(' ');
  const summaryText = `Analyzed "${filename}" (${words.length} words, ${lines.length} lines), classified as ${docType}. ${
    statutes.length > 0 ? `Governing frameworks detected: ${statutes.join(', ')}. ` : ''
  }${firstSentences ? `Excerpt: "${firstSentences.substring(0, 220)}${firstSentences.length > 220 ? '...' : ''}"` : ''}`;

  return {
    document_type: docType,
    word_count: words.length,
    line_count: lines.length,
    statutes_detected: statutes,
    executive_summary: summaryText,
    key_clauses: key_clauses.length ? key_clauses : [
      { title: 'Document Structure', detail: `${words.length} words parsed across ${lines.length} structured lines.` }
    ],
    risks: risks.length ? risks : ['Standard protective clauses appear present; perform manual review for commercial specifics.'],
    red_flags: red_flags.length ? red_flags : ['No critical one-sided red flags detected in text scan.'],
    suggestions
  };
}

function compareLegalDocuments(text1, name1, text2, name2) {
  const lines1 = cleanLines(text1);
  const lines2 = cleanLines(text2);
  const set1 = new Set(lines1.map(l => l.toLowerCase()));
  const set2 = new Set(lines2.map(l => l.toLowerCase()));

  const onlyIn1 = lines1.filter(l => !set2.has(l.toLowerCase()) && l.length > 15).slice(0, 8);
  const onlyIn2 = lines2.filter(l => !set1.has(l.toLowerCase()) && l.length > 15).slice(0, 8);

  const a1 = analyzeLegalDocument(text1, name1);
  const a2 = analyzeLegalDocument(text2, name2);

  const clauses1 = new Set(a1.key_clauses.map(c => c.title));
  const clauses2 = new Set(a2.key_clauses.map(c => c.title));

  const missingIn2 = [...clauses1].filter(c => !clauses2.has(c));
  const addedIn2 = [...clauses2].filter(c => !clauses1.has(c));

  const money1 = (text1.match(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?/gi) || []).slice(0, 5);
  const money2 = (text2.match(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d+)?/gi) || []).slice(0, 5);

  let md = `### Legal Redline & Structural Comparison\n\n`;
  md += `- **Document 1:** \`${name1}\` (${a1.word_count} words • ${a1.document_type})\n`;
  md += `- **Document 2:** \`${name2}\` (${a2.word_count} words • ${a2.document_type})\n\n`;

  md += `#### 1. Primary Differences & Clause Delta\n`;
  if (missingIn2.length === 0 && addedIn2.length === 0 && onlyIn1.length === 0 && onlyIn2.length === 0) {
    md += `- Both documents are substantially identical in text and clause coverage.\n`;
  } else {
    if (missingIn2.length > 0) {
      md += `- **Clauses in Document 1 MISSING from Document 2:** ${missingIn2.join(', ')}\n`;
    }
    if (addedIn2.length > 0) {
      md += `- **New Clauses ADDED in Document 2:** ${addedIn2.join(', ')}\n`;
    }
    if (onlyIn1.length > 0) {
      md += `\n**Excerpts unique to ${name1}:**\n${onlyIn1.map(l => `- "${l.substring(0, 140)}${l.length > 140 ? '...' : ''}"`).join('\n')}\n`;
    }
    if (onlyIn2.length > 0) {
      md += `\n**Excerpts unique to ${name2}:**\n${onlyIn2.map(l => `- "${l.substring(0, 140)}${l.length > 140 ? '...' : ''}"`).join('\n')}\n`;
    }
  }

  md += `\n#### 2. Financial & Statutory Comparison\n`;
  md += `- **Monetary Figures in Doc 1:** ${money1.length ? money1.join(', ') : 'None detected'}\n`;
  md += `- **Monetary Figures in Doc 2:** ${money2.length ? money2.join(', ') : 'None detected'}\n`;
  md += `- **Statutes in Doc 1:** ${a1.statutes_detected.length ? a1.statutes_detected.join(', ') : 'General Indian Law'}\n`;
  md += `- **Statutes in Doc 2:** ${a2.statutes_detected.length ? a2.statutes_detected.join(', ') : 'General Indian Law'}\n`;

  md += `\n#### 3. Potential Legal Risks in Document 2\n`;
  const combinedRisks = [...new Set([...a2.red_flags, ...a2.risks])].slice(0, 6);
  md += combinedRisks.map(r => `- ${r}`).join('\n');

  return md;
}

module.exports = {
  analyzeLegalDocument,
  compareLegalDocuments
};
