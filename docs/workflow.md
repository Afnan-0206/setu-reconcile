# Processing Workflow & Agent Pipeline: Setu

## Overview
Setu follows an explicit 5-stage processing pipeline that converts raw, heterogeneous bank and invoice data into an audit-ready reconciliation report.

---

## 1. Pipeline Stages

```
   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
   │ 1. PARSER    │      │ 2. NORMALIZE │      │ 3. MATCHER   │      │ 4. VERIFIER  │      │ 5. LEDGER    │
   │    AGENT     │ ───► │    AGENT     │ ───► │    AGENT     │ ───► │    AGENT     │ ───► │   GENERATOR  │
   │ (Ingestion)  │      │ (Cleaning)   │      │ (Multi-Tier) │      │ (Explanation)│      │  (Audit UI)  │
   └──────────────┘      └──────────────┘      └──────────────┘      └──────────────┘      └──────────────┘
```

### Stage 1: Parser Agent
- **Input**: Raw uploaded files (PDF, CSV, XLS).
- **Task**: Extract tabular records into raw arrays of payment entries and invoice entries.
- **Output**: Unfiltered `RawStatementRow[]` and `RawInvoiceRow[]`.

### Stage 2: Normalizer Agent
- **Input**: Raw extracted rows.
- **Task**: Standardize fields across different bank statement formats (HDFC vs SBI vs PhonePe merchant reports).
- **Actions**:
  - Convert dates to standard ISO strings (`YYYY-MM-DD`).
  - Sanitize monetary amounts (strip `,`, `INR`, `Rs.`).
  - Strip noisy prefixes like `UPI-`, `POS-`, `PAYTM-`, `NEFT-`.
  - Extract candidate VPAs (e.g. `user@upi`) and 12-digit UTR numbers.

### Stage 3: Matcher Agent
- **Input**: Normalized `Transaction[]` and `Invoice[]`.
- **Task**: Run multi-pass matching logic.
- **Pass 1**: UTR / Reference ID Exact Match.
- **Pass 2**: Amount Match + Date Proximity + VPA pattern match.
- **Pass 3**: Fuzzy Name Token Match + Multi-invoice combination check.
- **Output**: Array of candidate pairs with similarity scores ($0.0 - 1.0$).

### Stage 4: Verifier Agent
- **Input**: Candidate pairs & similarity scores.
- **Task**: Assign match confidence level (`EXACT`, `HIGH`, `MEDIUM`, `LOW`) and build bulleted human-readable rationale.
- **Rationale Examples**:
  - `✔ Amount matched exactly (₹12,400.00)`
  - `✔ UTR reference string matched (UTR: 420918274092)`
  - `✔ Name similarity 94% ("Rahul Sharma" vs "M/s Sharma Traders")`
  - `⚠ Transaction date is 2 days after invoice issue date`

### Stage 5: Ledger Generator
- **Input**: Verified reconciliation results.
- **Task**: Produce structured summary report and reactive state for UI rendering.
- **Output**: Categorized totals (Matched Count, Total Reconciled Value, Review Queue Count, Unmatched UPI Count).

---

## 2. Exception & Review Flow
When a transaction fails to achieve a high confidence score ($\ge 0.85$), the system routes it to the **Review Queue**:
1. The UI highlights the transaction in amber.
2. The Verifier Agent presents the top 3 alternative candidate invoices.
3. The user can confirm a match with 1-click or mark it as a standalone payment.
