/**
 * Benchmark Evaluation Execution Script
 * Executes the Setu 8-Stage Reconciliation Pipeline against the ground-truth benchmark suite.
 */

import { runReconciliationPipeline } from '../pipeline';
import { GROUND_TRUTH_BENCHMARK, SAMPLE_INVOICES, SAMPLE_TRANSACTIONS } from './sample-datasets';

export function runBenchmarkSuite() {
  console.log('🚀 Running Setu Reconciliation Engine Benchmark Evaluation...\n');

  const report = runReconciliationPipeline({
    transactions: SAMPLE_TRANSACTIONS,
    invoices: SAMPLE_INVOICES,
    groundTruth: GROUND_TRUTH_BENCHMARK,
  });

  const { ledger, evaluationReport, executionTimeMs } = report;
  const { summary } = ledger;

  console.log('---------------------------------------------------------');
  console.log(`📊 PIPELINE EXECUTION SUMMARY (${executionTimeMs} ms)`);
  console.log('---------------------------------------------------------');
  console.log(`Total Transactions Ingested: ${summary.totalTransactionsCount}`);
  console.log(`Total Open Invoices Ingested: ${summary.totalInvoicesCount}`);
  console.log(`Matched Entries:             ${summary.matchedCount}`);
  console.log(`Partial Payment Entries:     ${summary.partialCount}`);
  console.log(`Unmatched Transactions:      ${summary.unmatchedTransactionsCount}`);
  console.log(`Unmatched Invoices:          ${summary.unmatchedInvoicesCount}`);
  console.log(`Flagged Duplicates:          ${summary.duplicateFlagsCount}`);
  console.log(`Overall Match Rate:          ${summary.overallMatchRatePercentage}%`);
  console.log(`Average Confidence Score:    ${summary.averageConfidenceScore}`);
  console.log('---------------------------------------------------------\n');

  if (evaluationReport) {
    const { metrics } = evaluationReport;
    console.log('---------------------------------------------------------');
    console.log('🏆 GROUND TRUTH EVALUATION BENCHMARK METRICS (THEME 5)');
    console.log('---------------------------------------------------------');
    console.log(`Total Evaluated:      ${metrics.totalEvaluated}`);
    console.log(`True Positives (TP):  ${metrics.truePositives}`);
    console.log(`False Positives (FP): ${metrics.falsePositives}`);
    console.log(`True Negatives (TN):  ${metrics.trueNegatives}`);
    console.log(`False Negatives (FN): ${metrics.falseNegatives}`);
    console.log(`PRECISION:            ${(metrics.precision * 100).toFixed(2)}%`);
    console.log(`RECALL:               ${(metrics.recall * 100).toFixed(2)}%`);
    console.log(`F1 SCORE:             ${(metrics.f1Score * 100).toFixed(2)}%`);
    console.log(`ACCURACY:             ${(metrics.accuracy * 100).toFixed(2)}%`);
    console.log('---------------------------------------------------------\n');

    if (evaluationReport.mismatches.length > 0) {
      console.log('⚠️ MISMATCHED CASES DETECTED:');
      for (const m of evaluationReport.mismatches) {
        console.log(` - TX ${m.transactionId}: ${m.reason}`);
      }
    } else {
      console.log('✅ PERFECT 100% MATCH ACCURACY AGAINST GROUND TRUTH!');
    }
  }

  return report;
}

// Execute benchmark runner if executed directly
if (require.main === module) {
  runBenchmarkSuite();
}
