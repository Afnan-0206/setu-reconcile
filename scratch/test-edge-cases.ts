import { runReconciliationPipeline } from '../src/lib/pipeline';

console.log('--- RUNNING PIPELINE VERIFICATION AGAINST MALFORMED EDGE-CASE DATASETS ---');

// Edge Case Test 1: Incomplete, malformed SMS text with missing UTR, missing date, and blank lines
const malformedSmsInput = `
# Random comment line
Rs. 8,500 credited by Rahul Sharma on 15-10-2026

Received Rs 14,200 via Paytm from Aman Gupta
Broken line without amount or payer
UPI payment credited Rs 0.00
`;

const malformedInvoiceCsv = `
InvoiceNumber,Date,CustomerName,Amount,Status
INV-101,2026-10-15,Rahul Sharma,8500,OPEN
,,Incomplete Customer,,
INV-102,2026-10-14,Aman Gupta,14200,OPEN
`;

try {
  const report = runReconciliationPipeline({
    transactionContent: malformedSmsInput,
    invoiceContent: malformedInvoiceCsv,
  });

  console.log('✅ Edge Case Test Passed!');
  console.log(`- Session ID: ${report.sessionId}`);
  console.log(`- Transactions Parsed: ${report.ledger.summary.totalTransactionsCount}`);
  console.log(`- Invoices Parsed: ${report.ledger.summary.totalInvoicesCount}`);
  console.log(`- Matched Entries: ${report.ledger.matched.length}`);
  console.log(`- Parse Warnings: ${report.parseWarnings.length}`);
  console.log(`- Validation Issues: ${report.validationIssues.length}`);
} catch (err) {
  console.error('❌ Pipeline crashed with error:', err);
  process.exit(1);
}
