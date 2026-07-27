# Setu — Autonomous AI Payment Reconciliation Platform

> **The 6-Second Autonomous UPI Payment & Invoice Reconciliation Engine for Indian MSMEs**

Setu is an autonomous, explainable AI platform engineered for Indian Micro, Small, and Medium Enterprises (MSMEs). It ingests raw UPI bank statements (HDFC, ICICI, SBI, Axis, Paytm, Google Pay) and invoice ledgers, automatically resolves matches with **7-Node Decision Tree Explainability**, acts like a **Chartered Accountant AI Agent**, and generates audit-ready reports in seconds.

---

## 🚀 Hackathon Presentation & Story-Driven Demo

### The Story:
> *"A shop owner in Jaipur receives 50 UPI payments every day across PhonePe, Paytm, and Google Pay with vague narrations like `UPI/8899/RAHUL`. Matching these against 48 open invoices manually takes 45 minutes every evening. Setu automates this in 6 seconds with 100% transparent decision tree reasoning and actionable accountant advice."*

### Key Highlights:
- ⚡ **1-Click Flawless Demo (`🚀 Try Demo`)**: Featured instant demo execution running real benchmark dataset through the full 8-stage pipeline.
- 🤖 **AI Chartered Accountant Review Agent**: Generates human-like accountant assessments (*"Amount differs by ₹50. Invoice due yesterday. Payer name similarity 96%. Recommendation: Approve as cash discount"*).
- 🌲 **7-Node Explainability Decision Tree**: Visualizes deterministic steps (`Amount Match` → `Name Match` → `Date Match` → `Narration Match` → `Invoice Reference` → `Duplicate Check` → `Final Decision`).
- 📊 **Real-Time Analytics Dashboard**: SVG/Tailwind charts for Confidence Distribution, Status Breakdown, Stage Latency, and Top Matching Signals.
- 💡 **Smart Business Insights**: Executive insights flagging duplicate UTR credits, open balances, and payment delays.
- 🔄 **Interactive Impact Preview**: "What if I approve this?" real-time ERP simulation showing invoice status transition from `OPEN` to `PAID`.
- 🖨️ **Printable Audit PDF & Timestamped Exports**: Download structured CSV, JSON, or print official PDF audit certificates.
- ⌨️ **Power-User Keyboard Shortcuts**: `Ctrl+D` (Demo), `Ctrl+U` (Upload), `Ctrl+E` (Export), `Esc` (Clear Selection), `?` (Shortcuts Help).

---

## 🛠️ Architecture & Tech Stack

- **Framework**: [Next.js 15 App Router](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

```
setu-reconcile/
├── docs/                        # Complete Engineering & Judging Suite
│   ├── PRD.md                   # Product Requirements Document
│   ├── architecture.md          # System Architecture & Flow Diagrams
│   ├── workflow.md              # 8-Stage Agent Pipeline Specification
│   ├── matching-algorithm.md    # Multi-Tier Scoring Formulas & Weights
│   ├── explainability.md        # 7-Node Decision Tree Specification
│   ├── evaluation.md            # Benchmark Metrics & Ground Truth Suite
│   └── demo-script.md           # Story-Driven Hackathon Pitch Script
├── src/
│   ├── app/                     # Next.js App Router & API Endpoints (/api/reconcile, /api/demo, /api/health)
│   ├── components/              # Modular Production Components
│   │   ├── layout/              # Container, Layout
│   │   ├── ui/                  # Hero, BeforeAfterBanner, KeyboardShortcutsModal
│   │   ├── pipeline/            # Live 8-Stage Pipeline Animation
│   │   ├── upload/              # Drag & Drop / File Picker / Text Paste Workspace
│   │   ├── ledger/              # KpiDashboard, SmartBusinessInsights, AnalyticsDashboard, LedgerTable, ReportModal
│   │   └── agent/               # ExplainabilityPanel, AiAccountantReviewCard, ImpactPreviewCard, UnmatchedDiagnosticCard
│   ├── lib/                     # Domain Types & Engines
│   │   ├── explainability/      # 7-Node Decision Tree Graph Generator
│   │   ├── matcher/             # Multi-Signal Scoring Engine (Jaro-Winkler, Levenshtein, Token Overlap)
│   │   ├── parser/              # Bank CSV & SMS Text Ingestion Parser
│   │   └── types/               # Strict Domain Interfaces
│   └── hooks/                   # Custom Hooks (useReconciliationSession, useKeyboardShortcuts)
```

---

## 🚀 Quickstart

1. Clone & Install:
   ```bash
   git clone https://github.com/Afnan-0206/setu-reconcile.git

   cd setu-reconcile
   npm install
   ```

2. Run Local Development Server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and click **🚀 Try Demo** or press `Ctrl + D`!
   Try it on https://setu-reconcile.vercel.app/ 

3. Build Verification (Zero Warnings):
   ```bash
   npm run lint
   npm run build
   ```

---

## 📄 License
MIT License. Engineered for Indian MSMEs with precision engineering.
# setu-reconcile
