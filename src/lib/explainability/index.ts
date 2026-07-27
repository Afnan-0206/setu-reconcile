/**
 * Explainability Model & Decision Tree Engine
 * Transforms reconciliation scores and signals into an explicit 7-step Decision Tree Node Graph.
 * Stage logging and null-safe graph generation.
 */

import {
  DecisionTreeNode,
  ExplainabilityGraph,
  ReconciliationResult,
} from '../types/domain';
import { formatCurrencyINR } from '../utils/currency';
import { logger } from '../logger';

/**
 * Builds a structured 7-stage Decision Tree Graph for a given reconciliation result.
 */
export function buildExplainabilityGraph(
  result: ReconciliationResult
): ExplainabilityGraph {
  const { candidate, confidenceScore, recommendation } = result;
  const { breakdown, transaction: tx, invoice: inv } = candidate;

  const rootNodes: DecisionTreeNode[] = [];


  // Step 1: Amount Match Node
  const amountPass = breakdown.amountScore >= 0.95;
  rootNodes.push({
    nodeId: `node_1_amount_${tx.id}`,
    title: 'Amount Verification',
    stepNumber: 1,
    result: amountPass ? 'PASS' : breakdown.isPartialAmount ? 'PARTIAL' : 'FAIL',
    valueObserved: `${formatCurrencyINR(tx.amount)} (TX) vs ${formatCurrencyINR(inv.amount)} (INV)`,
    thresholdRequired: 'Exact or Partial Settlement',
    rationale: breakdown.isPartialAmount
      ? `Partial payment identified: ${formatCurrencyINR(tx.amount)} deposited towards ${formatCurrencyINR(inv.amount)} (${Math.round((breakdown.partialRatio || 0) * 100)}% settled)`
      : amountPass
      ? `Exact monetary amount matched: ${formatCurrencyINR(tx.amount)}`
      : `Monetary offset: TX ${formatCurrencyINR(tx.amount)} vs Invoice ${formatCurrencyINR(inv.amount)}`,
  });

  // Step 2: Name Match Node
  const namePass = breakdown.nameScore >= 0.75;
  rootNodes.push({
    nodeId: `node_2_name_${tx.id}`,
    title: 'Payer & Customer Name Match',
    stepNumber: 2,
    result: namePass ? 'PASS' : breakdown.nameScore >= 0.5 ? 'PARTIAL' : 'FAIL',
    valueObserved: `"${tx.cleanPayerName}" vs "${inv.cleanCustomerName}"`,
    thresholdRequired: '75% Similarity',
    rationale: `Composite hybrid name similarity calculated as ${Math.round(breakdown.nameScore * 100)}% (Token overlap: ${Math.round(breakdown.nameSignalBreakdown.tokenSimilarityScore * 100)}%, Jaro-Winkler: ${Math.round(breakdown.nameSignalBreakdown.jaroWinklerScore * 100)}%, Levenshtein: ${Math.round(breakdown.nameSignalBreakdown.levenshteinScore * 100)}%)`,
  });

  // Step 3: Date Proximity Node
  const datePass = breakdown.daysDifference <= 3;
  rootNodes.push({
    nodeId: `node_3_date_${tx.id}`,
    title: 'Date Proximity Check',
    stepNumber: 3,
    result: datePass ? 'PASS' : breakdown.daysDifference <= 7 ? 'PARTIAL' : 'FAIL',
    valueObserved: `${tx.isoDate} (TX) vs ${inv.isoDate} (INV)`,
    thresholdRequired: 'Within 7 Days',
    rationale: breakdown.daysDifference === 0
      ? 'Same-day transaction settlement'
      : `Transaction credited ${breakdown.daysDifference} day(s) apart from invoice issue date`,
  });

  // Step 4: Narration Match Node
  const narrationPass = breakdown.narrationScore >= 0.7;
  rootNodes.push({
    nodeId: `node_4_narration_${tx.id}`,
    title: 'Narration Text & Keyword Match',
    stepNumber: 4,
    result: narrationPass ? 'PASS' : breakdown.narrationScore > 0 ? 'PARTIAL' : 'SKIPPED',
    valueObserved: tx.normalizedNarration || 'Raw bank narration',
    thresholdRequired: 'Keyword & Token Presence',
    rationale: narrationPass
      ? 'Raw bank narration text contains key customer or invoice tokens'
      : 'No direct narration keyword token overlap found',
  });

  // Step 5: Invoice Reference Tag Node
  const utrPass = breakdown.utrScore === 1.0;
  rootNodes.push({
    nodeId: `node_5_ref_${tx.id}`,
    title: 'Invoice Reference / UTR Tag Check',
    stepNumber: 5,
    result: utrPass ? 'PASS' : breakdown.utrScore > 0 ? 'PARTIAL' : 'SKIPPED',
    valueObserved: tx.extractedUtr ? `UTR: ${tx.extractedUtr}` : 'No UTR in narration',
    thresholdRequired: 'Explicit UTR or Invoice Tag String',
    rationale: utrPass
      ? `Explicit bank reference tag confirmed: ${tx.extractedUtr || inv.invoiceNumber}`
      : 'No direct UTR or invoice reference tag string found in narration',
  });

  // Step 6: Duplicate Check Node
  rootNodes.push({
    nodeId: `node_6_dup_${tx.id}`,
    title: 'Duplicate Transaction Integrity',
    stepNumber: 6,
    result: candidate.isDuplicateCandidate ? 'FAIL' : 'PASS',
    valueObserved: candidate.isDuplicateCandidate ? 'Duplicate Bank UTR' : 'Unique Credit',
    thresholdRequired: 'Single Unique UTR Claim',
    rationale: candidate.isDuplicateCandidate
      ? '⚠️ Warning: Bank UTR is shared across multiple records. Flagged for manual audit.'
      : 'Passed unique single-credit UTR validation.',
  });

  // Step 7: Final Decision Node
  rootNodes.push({
    nodeId: `node_7_final_${tx.id}`,
    title: 'Final Reconciliation Decision',
    stepNumber: 7,
    result: recommendation === 'AUTO_APPROVE' || recommendation === 'RECOMMEND_APPROVE' ? 'PASS' : 'PARTIAL',
    valueObserved: recommendation,
    thresholdRequired: `${Math.round(confidenceScore * 100)}% Composite Confidence`,
    rationale: `System assigned ${result.confidenceTier} tier with ${Math.round(confidenceScore * 100)}% composite confidence score. Recommendation: ${recommendation}.`,
  });

  const summaryParagraph = `Matched transaction ${tx.id} (${formatCurrencyINR(tx.amount)}) with invoice ${inv.invoiceNumber} (${formatCurrencyINR(inv.amount)}) with ${Math.round(confidenceScore * 100)}% confidence based on ${(result.humanReadableExplanation || []).join(', ')}.`;

  return {
    graphId: `graph_${candidate.candidateId}`,
    transactionId: tx.id,
    invoiceId: inv.id,
    rootNodes,
    finalDecision: recommendation,
    compositeConfidence: confidenceScore,
    summaryParagraph,
  };
}
