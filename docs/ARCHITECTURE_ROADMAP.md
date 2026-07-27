# Setu Reconcile — Production Engineering & Architecture Roadmap

> **Architectural blueprint for scaling Setu from a high-speed hackathon platform to an enterprise-grade AI financial reconciliation engine.**

---

## 1. ⚡ Live Pipeline Streaming Architecture (SSE & WebSockets)

To scale real-time pipeline execution traces to millions of daily events:

```mermaid
sequenceDiagram
    autonumber
    actor User as Frontend UI
    participant SSE as Next.js SSE Stream Handler (/api/reconcile/stream)
    participant Bus as Redis Event Bus / Event Emitter
    participant Pipeline as 8-Stage Reconciliation Engine

    User->>SSE: POST /api/reconcile/stream (EventSource connection)
    SSE->>Pipeline: Trigger execution session
    loop Stage Execution (Parser → Normalizer → Verifier → Matcher → Reviewer → Explainability → Ledger)
        Pipeline->>Bus: Emit stage event (stage_started, duration_ms, candidate_count)
        Bus->>SSE: Push SSE chunk: event: stage_progress
        SSE-->>User: Stream JSON patch: { stage: "Matcher", status: "success", durationMs: 140 }
    end
    Pipeline->>Bus: Emit event: execution_completed
    Bus->>SSE: Push final event payload: event: ledger_completed
    SSE-->>User: Stream full Ledger & Decision Tree Graph
```

### Protocol Choice: Server-Sent Events (SSE)
- **HTTP/2 Native Multiplexing**: Simple one-way server-to-client streaming without WebSocket handshake overhead.
- **Automatic Reconnection**: Built-in `EventSource` retry handling.

---

## 2. 🗄️ Database Schema & Persistence Layer (PostgreSQL / Supabase)

To persist sessions, raw uploads, normalized entities, candidate scores, and audit compliance trails:

```sql
-- 1. Reconcile Sessions Table
CREATE TABLE reconcile_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    status VARCHAR(32) NOT NULL, -- 'PROCESSING', 'COMPLETED', 'ERROR'
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    total_latency_ms INT,
    average_confidence NUMERIC(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Ingested Transactions Table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES reconcile_sessions(id) ON DELETE CASCADE,
    raw_id VARCHAR(64) NOT NULL,
    iso_date DATE NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    payer_name TEXT NOT NULL,
    clean_payer_name TEXT NOT NULL,
    vpa VARCHAR(128),
    utr VARCHAR(64),
    raw_narration TEXT NOT NULL,
    bank_name VARCHAR(64)
);

-- 3. Ingested Invoices Table
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES reconcile_sessions(id) ON DELETE CASCADE,
    invoice_number VARCHAR(64) NOT NULL,
    iso_date DATE NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    customer_name TEXT NOT NULL,
    clean_customer_name TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN'
);

-- 4. Reconciled Matches & Decision Trees
CREATE TABLE reconciled_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES reconcile_sessions(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id),
    invoice_id UUID REFERENCES invoices(id),
    confidence_score NUMERIC(5,4) NOT NULL,
    confidence_tier VARCHAR(16) NOT NULL, -- 'EXACT', 'HIGH', 'MEDIUM', 'LOW'
    risk_level VARCHAR(16) NOT NULL,       -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    recommendation VARCHAR(32) NOT NULL,   -- 'AUTO_APPROVE', 'MANUAL_REVIEW', 'REJECT'
    decision_tree_graph JSONB NOT NULL,
    accountant_advice TEXT,
    reconciled_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexing for sub-10ms query speeds
CREATE INDEX idx_transactions_utr ON transactions(utr);
CREATE INDEX idx_transactions_session ON transactions(session_id);
CREATE INDEX idx_invoices_number ON invoices(invoice_number);
```

---

## 3. 🤖 "Ask Setu AI" LLM Function Calling Engine

Architecture for LLM agent function calling over financial ledgers:

```ts
// OpenAI / Anthropic Tool Calling Definition
export const askSetuTools = [
  {
    type: "function",
    function: {
      name: "query_reconciliation_ledger",
      description: "Query matched entries, unmatched invoices, or duplicate UTR flags from the current reconciliation session",
      parameters: {
        type: "object",
        properties: {
          query_type: {
            type: "string",
            enum: ["MATCH_REASON", "UNMATCHED_EXPLANATION", "DUPLICATE_UTRS", "OPEN_BALANCE"]
          },
          invoice_number: { type: "string" },
          transaction_id: { type: "string" }
        },
        required: ["query_type"]
      }
    }
  }
];
```

---

## 4. 📄 Multi-Format Ingestion & OCR Engine

- **PDF Bank Statements**: Tesseract.js / AWS Textract OCR layer extracting tabular transaction dates, debit/credit values, and UTR strings.
- **Excel & CSV Ingestion**: `xlsx` parser converting XLSX sheets directly into normalized transaction/invoice arrays.
- **Bank SMS & WhatsApp Text**: Natural language regex parser capturing Paytm/PhonePe credit alerts (`"Received Rs 8500 via Paytm from Rahul Sharma Ref: 420918274092"`).

---

## 5. 🔌 Enterprise ERP & Bank API Connectors

- **HDFC / ICICI Corporate Direct Banking**: Open API webhooks pushing real-time bank statement credits directly to `/api/reconcile`.
- **Tally Prime & Zoho Books Sync**: Automatic XML / JSON ledger postings updating invoice status from `OPEN` to `PAID`.
