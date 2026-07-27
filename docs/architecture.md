# System Architecture: Setu

## High-Level Architecture Overview

```
                      +-----------------------------+
                      |     Client (Next.js 15)      |
                      |  React Server Components   |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |    Setu Orchestrator API    |
                      +--------------+--------------+
                                     |
        +----------------------------+----------------------------+
        |                            |                            |
        v                            v                            v
+---------------+            +---------------+            +---------------+
|  Parser Stage |            |Normalize Stage|            | Matcher Stage |
| (PDF/CSV/XLS) |            | (Standardizer)|            | (Multi-Tier)  |
+---------------+            +---------------+            +---------------+
                                                                  |
                                                                  v
                                                          +---------------+
                                                          | Verifier Agent|
                                                          | (Explainable) |
                                                          +---------------+
                                                                  |
                                                                  v
                                                          +---------------+
                                                          |  Ledger Gen   |
                                                          +---------------+
```

---

## 1. Tech Stack Boundaries
- **Framework**: Next.js 15 with App Router (`src/app/`).
- **Language**: Strict TypeScript.
- **Styling**: Tailwind CSS v4 with custom SaaS tokens and utility primitives (`clsx`, `tailwind-merge`).
- **Icons**: Lucide React.
- **State & Data Flow**: Unidirectional React Server Components + lightweight client hooks for interactive review state.

---

## 2. Directory & Module Responsibilities

```
src/
├── app/                  # Next.js App Router (pages, global layouts, route handlers)
├── components/           # Component hierarchy
│   ├── layout/           # Global Navbar, Footer, Container wrappers
│   ├── ui/               # Reusable UI primitives (Button, Card, Badge, SectionTitle)
│   ├── pipeline/         # Agent Pipeline stage visualizations
│   ├── upload/           # File drag-and-drop & parsing feedback components
│   ├── ledger/           # Reconciled table view & manual matching interface
│   └── agent/            # AI reasoning drawer & match explanation cards
├── lib/                  # Business logic & algorithms
│   ├── parser/           # PDF/CSV statement extractors
│   ├── matcher/          # Deterministic + Fuzzy + AI scoring engine
│   ├── reviewer/         # Confidence score & evidence generator
│   ├── constants/        # Pipeline configs, feature sets, site metadata
│   ├── utils/            # `cn` helper, formatters (INR currency, dates)
│   └── types/            # Strict domain model interfaces
├── hooks/                # Custom React hooks (useScroll, useReconcileSession)
├── services/             # Service abstraction layer for background processing
└── styles/               # CSS modules & global design tokens
```

---

## 3. Data Processing Architecture
1. **Ingestion**: User uploads 1 UPI Statement (CSV/PDF) and 1 Invoice Ledger (CSV/Excel).
2. **Parsing**: Format-specific parsers map raw rows into normalized internal data structures (`Transaction[]` and `Invoice[]`).
3. **Normalization**: Cleaning names (lowercasing, removing honorifics like "M/s", "Shree", stripping bank transaction fees), converting amounts to base units (paise/rupees), and parsing standard ISO dates.
4. **Multi-Tier Matching**:
   - Tier 1: Exact UTR / Reference ID matching. Score = 1.0 (100%).
   - Tier 2: Amount + Proximity Date + VPA matching. Score = 0.85 – 0.95.
   - Tier 3: Fuzzy Levenshtein / Jaro-Winkler string similarity + AI LLM semantic fallback. Score = 0.50 – 0.84.
5. **Verification & Explanation**: Every match candidate receives a list of satisfied confidence criteria (`ReasoningDetail`). Matches below threshold (e.g. 70%) are tagged as `REQUIRES_REVIEW`.
6. **Ledger Render**: Interactive table with filtering (Matched, Review Required, Unmatched).
