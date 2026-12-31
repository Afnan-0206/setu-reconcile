# Setu — Payment reconciliation

Setu is a prototype for matching UPI or bank payment records against invoice ledgers. It helps Indian small-business owners understand which invoices appear paid, which payments need review, and why the matching engine reached a decision.

## What you can do

- Load the built-in synthetic demo, upload supported CSV files or paste transaction and invoice text.
- Parse and normalize payment/invoice data through a rule-based reconciliation pipeline.
- Rank candidate matches using amount, date, customer-name and reference signals.
- Inspect match confidence, duplicate flags, partial or split-payment suggestions, and unmatched records.
- Review the explainability panel and accounting suggestions.
- Export the available ledger/report formats as CSV or JSON, or print a report.

Setu aims to assist a human reviewer. It does not initiate payments, connect directly to a bank account, modify ERP records, or certify financial/audit compliance.

## Quick start

```sh
npm ci
npm run dev
```

Open **http://localhost:3000** and select **Try Demo**. For your own test data, use synthetic or redacted transaction records and an invoice ledger.

## What happens to the data

1. Parse and normalize input.
2. Validate data structure, dates, amounts and duplicate references.
3. Score candidate transaction–invoice matches.
4. Assign confidence tiers and review recommendations.
5. Build the ledger, explainability details and analytics.
6. Inspect or export results.

The Next.js and TypeScript application includes API handlers, modular parsing and matching engines, a reviewer and ledger/report UI.

| File/folder | Purpose |
| --- | --- |
| [src/app/api/](src/app/api/) | API entry points |
| [src/lib/parser/](src/lib/parser/) | CSV and pasted input parsing |
| [src/lib/matcher/](src/lib/matcher/) | Multi-signal matching and split matching |
| [src/lib/reviewer/](src/lib/reviewer/) | Review rationale and recommendations |
| [src/lib/ledger/](src/lib/ledger/) | Reconciliation ledger |
| [src/components/ledger/](src/components/ledger/) | Reporting and analytics UI |

For detailed implementation, see [architecture](docs/architecture.md), [API contract](docs/api-contract.md), [matching algorithm](docs/matching-algorithm.md), [workflow](docs/workflow.md), and [evaluation](docs/evaluation.md).

## Verification

```sh
npm run lint
npm run build
```

[src/lib/__tests__/pipeline.test.ts](src/lib/__tests__/pipeline.test.ts) contains pipeline, parser, normalization and benchmark test functions. A repeatable package-level test command is still needed. Demo speed and match rates depend on dataset characteristics; they are not guaranteed on arbitrary imported data.

## Current limits

- Matching is deterministic/scoring-based; accountant-like text is a recommendation rather than a qualified accountant's advice.
- Split-payment matches need stronger cross-customer and ambiguity safeguards. See [the matching regression roadmap](https://github.com/Afnan-0206/setu-reconcile/issues/1).
- CSV and JSON exports are not a substitute for official accounting records; check entries against source records before using them.
- Use only redacted data outside a trusted local environment. No live bank/UPI integration or compliance certification is claimed.
