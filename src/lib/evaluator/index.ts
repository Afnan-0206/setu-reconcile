/**
 * Evaluation Engine Module (Hackathon Theme 5 - Evals & Benchmarks)
 * Benchmarks reconciliation pipeline against ground-truth test data.
 * Computes Precision, Recall, F1 Score, Accuracy, False Positive/Negative counts, and Latency.
 */

import {
  EvaluationMetric,
  EvaluationReport,
  GroundTruthPair,
  Ledger,
  ScoringProfile,
} from '../types/domain';
import { DEFAULT_SCORING_PROFILE } from '../matcher/scoring-profiles';

/**
 * Evaluates a completed Ledger against known ground-truth benchmark pairs.
 */
export function evaluatePipelinePerformance(
  ledger: Ledger,
  groundTruth: readonly GroundTruthPair[],
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE,
  executionTimeMs = 0
): EvaluationReport {
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;
  let trueNegatives = 0;

  const mismatches: {
    transactionId: string;
    expectedInvoiceId?: string;
    actualInvoiceId?: string;
    confidenceScore: number;
    reason: string;
  }[] = [];

  // Map actual matches produced by the ledger
  const actualMatchMap = new Map<string, { invoiceId: string; score: number }>();
  for (const entry of ledger.matched) {
    actualMatchMap.set(entry.transaction.rawId, {
      invoiceId: entry.invoice.rawId,
      score: entry.confidenceScore,
    });
  }
  for (const entry of ledger.partial) {
    actualMatchMap.set(entry.transaction.rawId, {
      invoiceId: entry.invoice.rawId,
      score: entry.confidenceScore,
    });
  }

  // Evaluate each ground-truth transaction
  for (const gt of groundTruth) {
    const actual = actualMatchMap.get(gt.transactionId);

    if (gt.expectedInvoiceId) {
      // Ground truth expected a match
      if (actual && actual.invoiceId === gt.expectedInvoiceId) {
        truePositives++;
      } else if (actual && actual.invoiceId !== gt.expectedInvoiceId) {
        falsePositives++;
        mismatches.push({
          transactionId: gt.transactionId,
          expectedInvoiceId: gt.expectedInvoiceId,
          actualInvoiceId: actual.invoiceId,
          confidenceScore: actual.score,
          reason: `Mismatched invoice ID (Expected ${gt.expectedInvoiceId}, actual ${actual.invoiceId})`,
        });
      } else {
        falseNegatives++;
        mismatches.push({
          transactionId: gt.transactionId,
          expectedInvoiceId: gt.expectedInvoiceId,
          actualInvoiceId: undefined,
          confidenceScore: 0,
          reason: `Failed to match expected invoice ${gt.expectedInvoiceId} (False Negative)`,
        });
      }
    } else {
      // Ground truth expected unmatched transaction
      if (actual) {
        falsePositives++;
        mismatches.push({
          transactionId: gt.transactionId,
          expectedInvoiceId: undefined,
          actualInvoiceId: actual.invoiceId,
          confidenceScore: actual.score,
          reason: `Matched transaction that should have remained unmatched (False Positive)`,
        });
      } else {
        trueNegatives++;
      }
    }
  }

  const totalEvaluated = groundTruth.length;
  const precision = truePositives + falsePositives > 0
    ? Math.round((truePositives / (truePositives + falsePositives)) * 10000) / 10000
    : 1.0;

  const recall = truePositives + falseNegatives > 0
    ? Math.round((truePositives / (truePositives + falseNegatives)) * 10000) / 10000
    : 1.0;

  const f1Score = precision + recall > 0
    ? Math.round(((2 * precision * recall) / (precision + recall)) * 10000) / 10000
    : 0.0;

  const accuracy = totalEvaluated > 0
    ? Math.round(((truePositives + trueNegatives) / totalEvaluated) * 10000) / 10000
    : 1.0;

  const metrics: EvaluationMetric = {
    totalEvaluated,
    truePositives,
    falsePositives,
    trueNegatives,
    falseNegatives,
    precision,
    recall,
    f1Score,
    accuracy,
    averageConfidence: ledger.summary.averageConfidenceScore,
    executionTimeMs,
  };

  return {
    reportId: `eval_${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    profileUsed: profile,
    metrics,
    mismatches,
  };
}
