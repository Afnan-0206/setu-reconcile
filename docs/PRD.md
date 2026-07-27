# Product Requirements Document (PRD): Setu

## 1. Product Summary
**Setu** is an AI-powered UPI payment reconciliation platform tailored specifically for Indian Micro, Small, and Medium Enterprises (MSMEs). MSMEs receive dozens to thousands of payments daily via multiple UPI channels (Google Pay, PhonePe, Paytm, BHIM, bank QR codes). Matching raw UPI bank statements with open invoices or sales records is currently a manual, error-prone process that consumes 15–20 hours per week for business owners or accountants.

Setu bridges this gap by automatically parsing UPI statements and invoice ledgers, running deterministic and AI-assisted fuzzy matching algorithms, and presenting transparent, explainable decisions with confidence scores.

---

## 2. Problem Statement
1. **Unstructured UPI Descriptions**: UPI transaction notes contain customer handles, nicknames, truncated VPAs (e.g., `rahul123@okicici`), or raw bank UTR reference numbers without explicit invoice IDs.
2. **Name Mismatches**: Customer names on bank accounts frequently differ from invoice bill-to names (e.g., invoice reads "M/s Sharma Traders", UPI payer is "Rahul Sharma").
3. **Partial & Split Payments**: Customers pay in installments across multiple dates or combine multiple invoice payments into a single UPI transfer.
4. **Time & Error Burden**: Manual matching leads to missed follow-ups, delayed GST filing reconciliation, and incorrect ledger entries.

---

## 3. Core Objectives & Key Results (OKRs)
- **Automated Match Rate**: Achieve > 85% automatic resolution without human intervention.
- **Explainability**: 100% of matches must include human-readable evidence strings (e.g., "Amount matched (₹8,500), Name similarity 92%, Date within 24h").
- **Speed**: Process statements of up to 500 transactions in < 60 seconds.
- **Zero Friction**: Zero login required for basic reconciliation sessions to eliminate onboarding friction.

---

## 4. Key Features
### Feature 1: Multi-Format Statement & Invoice Parsing
- Supports PDF bank statements (HDFC, ICICI, SBI, Axis, Kotak), CSV, and Excel spreadsheets.
- Intelligent extraction of Date, Amount, UTR / RRN, Payer Name, and VPA handle.

### Feature 2: Multi-Tier Reconciliation Engine
- **Tier 1 (Deterministic)**: Direct match on UTR / Invoice Number exact strings.
- **Tier 2 (Heuristic Rule Match)**: Exact Amount + Date proximity (±3 days) + Exact VPA match.
- **Tier 3 (AI Fuzzy & Semantic Match)**: LLM/NLP fuzzy similarity for entity names, partial payment detection, and multi-invoice bundling.

### Feature 3: Agent Pipeline Architecture
1. **Parser Agent**: Extracts clean structured JSON from noisy PDFs/CSVs.
2. **Normalizer Agent**: Standardizes amounts, currencies, Indian phone numbers, dates (DD/MM/YYYY vs MM/DD/YYYY), and string tokens.
3. **Matcher Agent**: Executes multi-tier score calculation (0–100%).
4. **Verifier Agent**: Generates audit-ready evidence rationales and flags low-confidence (<70%) matches for manual review.
5. **Ledger Generator**: Compiles reconciled statement tables exportable to CSV/Excel.

---

## 5. Non-Functional Requirements
- **Privacy & Security**: Statements processed in ephemeral memory sessions; zero persistent data retention without explicit export.
- **Performance**: Instant UI updates with client-side reactive progress indicators.
- **Accessibility & UX**: Accessible color contrast, keyboard navigable, responsive across desktop, tablet, and mobile browsers.
