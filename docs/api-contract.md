# API Contract & Schema Specification: Setu

## Base Endpoint
`/api/v1`

---

## 1. Parse Statement & Invoices
### `POST /api/v1/parse`

**Request (`multipart/form-data`)**:
- `statement`: File (PDF/CSV/XLS) - Bank or UPI Statement
- `invoices`: File (CSV/XLS) - Invoice Ledger

**Response (`200 OK`)**:
```json
{
  "sessionId": "ses_98240192840",
  "parsedTransactionsCount": 42,
  "parsedInvoicesCount": 38,
  "transactions": [
    {
      "id": "tx_01",
      "date": "2026-07-24",
      "payerName": "Rahul Sharma",
      "vpa": "rahul.sharma@okicici",
      "utr": "420918274092",
      "amount": 8500.00,
      "rawDescription": "UPI-RAHUL SHARMA-420918274092-PAYMENT"
    }
  ],
  "invoices": [
    {
      "id": "inv_104",
      "invoiceNumber": "INV-104",
      "date": "2026-07-23",
      "customerName": "M/s Sharma Traders",
      "amount": 8500.00,
      "status": "OPEN"
    }
  ]
}
```

---

## 2. Execute Reconciliation Run
### `POST /api/v1/reconcile`

**Request (`application/json`)**:
```json
{
  "sessionId": "ses_98240192840",
  "matchingThreshold": 0.70
}
```

**Response (`200 OK`)**:
```json
{
  "sessionId": "ses_98240192840",
  "summary": {
    "totalTransactions": 42,
    "totalInvoices": 38,
    "matchedCount": 35,
    "reviewRequiredCount": 4,
    "unmatchedCount": 3,
    "totalReconciledAmount": 348500.00
  },
  "matches": [
    {
      "matchId": "match_01",
      "transactionId": "tx_01",
      "invoiceId": "inv_104",
      "confidenceScore": 0.96,
      "confidenceTier": "EXACT",
      "reasoning": [
        { "criterion": "Amount Match", "matched": true, "detail": "₹8,500 matched exactly" },
        { "criterion": "Name Similarity", "matched": true, "detail": "92% match ('Rahul Sharma' → 'M/s Sharma Traders')" },
        { "criterion": "Date Proximity", "matched": true, "detail": "Date within 1 day (24 Jul vs 23 Jul)" }
      ]
    }
  ]
}
```
