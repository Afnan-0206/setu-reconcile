/**
 * Ledger Builder Agent Module
 * Compiles matched entries, partial payments, unmatched pools, duplicate flags, and summary stats into a complete Ledger object.
 * Stage logging and safe statistical calculations.
 */

import {
  DuplicateFlag,
  Ledger,
  LedgerSummary,
  NormalizedInvoice,
  NormalizedTransaction,
  OneToManySplitEntry,
  ManyToOneSplitEntry,
  PartialPaymentEntry,
  ReconciliationResult,
  ReconciledEntry,
  ReviewItem,
  ScoringProfile,
} from '../types/domain';
import { buildExplainabilityGraph } from '../explainability';
import { logger } from '../logger';
import { findSplitMatches, generateCandidateMatrices } from '../matcher';
import { DEFAULT_SCORING_PROFILE } from '../matcher/scoring-profiles';

/**
 * Builds a complete audit-ready Ledger from reconciliation results and normalized datasets.
 */
export function buildLedger(
  results: readonly ReconciliationResult[],
  transactions: readonly NormalizedTransaction[],
  invoices: readonly NormalizedInvoice[],
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE
): Ledger {
  logger.info(`[LEDGER] Building audit ledger across ${results.length} reconciliation results`);

  const matchedEntries: ReconciledEntry[] = [];
  const partialEntries: PartialPaymentEntry[] = [];
  const duplicateFlags: DuplicateFlag[] = [];
  const reviewQueue: ReviewItem[] = [];

  const matchedTxIds = new Set<string>();
  const matchedInvIds = new Set<string>();

  // Process high-confidence results
  for (const res of results) {
    if (!res || !res.candidate) continue;
    const { candidate, confidenceScore, confidenceTier, recommendation, reviewItem } = res;
    const { transaction: tx, invoice: inv } = candidate;

    if (!tx || !inv) continue;

    // Collect manual review items
    if (needsReview(recommendation, candidate.isDuplicateCandidate)) {
      if (reviewItem && !reviewQueue.some((r) => r.reviewId === reviewItem.reviewId)) {
        reviewQueue.push(reviewItem);
      }
    }

    // Skip if already reconciled by a higher-scoring candidate
    if (matchedTxIds.has(tx.id) || matchedInvIds.has(inv.id)) {
      if (candidate.isDuplicateCandidate && tx.extractedUtr) {
        duplicateFlags.push({
          flagId: `flag_${tx.id}_${Date.now().toString(36)}`,
          primaryTransactionId: Array.from(matchedTxIds)[0] || tx.id,
          duplicateTransactionId: tx.id,
          invoiceId: inv.id,
          reason: `Duplicate Bank UTR ${tx.extractedUtr} claimed by multiple transactions`,
          utr: tx.extractedUtr,
        });
      }
      continue;
    }

    if (
      recommendation === 'AUTO_APPROVE' ||
      recommendation === 'RECOMMEND_APPROVE' ||
      (candidate.score >= profile.recommendApproveThreshold && !matchedInvIds.has(inv.id))
    ) {
      if (candidate.matchCategory === 'PARTIAL') {
        const paidAmount = tx.amount || 0;
        const remaining = Math.max(0, (inv.amount || 0) - paidAmount);

        partialEntries.push({
          entryId: `part_${tx.id}_${inv.id}`,
          transaction: tx,
          invoice: inv,
          paidAmount,
          invoiceTotal: inv.amount || 0,
          remainingBalance: remaining,
          confidenceScore,
          result: res,
        });
        matchedTxIds.add(tx.id);
      } else {
        const graph = buildExplainabilityGraph(res);
        matchedEntries.push({
          entryId: `entry_${tx.id}_${inv.id}`,
          transaction: tx,
          invoice: inv,
          confidenceScore,
          confidenceTier,
          result: res,
          explainabilityGraph: graph,
        });
        matchedTxIds.add(tx.id);
        matchedInvIds.add(inv.id);
      }
    } else if (candidate.isDuplicateCandidate && tx.extractedUtr) {
      duplicateFlags.push({
        flagId: `flag_${tx.id}_${Date.now().toString(36)}`,
        primaryTransactionId: tx.id,
        duplicateTransactionId: tx.id,
        invoiceId: inv.id,
        reason: `Duplicate UTR ${tx.extractedUtr} flagged for manual review`,
        utr: tx.extractedUtr,
      });
    }
  }

  // Filter initial unmatched pools
  let unmatchedTransactions = transactions.filter((tx) => tx && !matchedTxIds.has(tx.id));
  let unmatchedInvoices = invoices.filter((inv) => inv && !matchedInvIds.has(inv.id));

  // Run Split Payment Reconciliation for remaining unmatched pools
  const splitResult = findSplitMatches(unmatchedTransactions, unmatchedInvoices);
  const splitOneToMany: OneToManySplitEntry[] = splitResult.oneToMany;
  const splitManyToOne: ManyToOneSplitEntry[] = splitResult.manyToOne;

  // Update unmatched pools after split matching
  unmatchedTransactions = unmatchedTransactions.filter((tx) => !splitResult.matchedTxIds.has(tx.id));
  unmatchedInvoices = unmatchedInvoices.filter((inv) => !splitResult.matchedInvIds.has(inv.id));

  // Generate Candidate Matrices for top-5 options
  const candidateMatrices = generateCandidateMatrices(transactions, invoices, profile);

  // Calculate Summary Statistics
  const totalTxValue = transactions.reduce((acc, tx) => acc + (tx?.amount || 0), 0);
  const totalInvValue = invoices.reduce((acc, inv) => acc + (inv?.amount || 0), 0);

  const reconciledTxValue = matchedEntries.reduce((acc, e) => acc + (e.transaction?.amount || 0), 0);
  const partialTxValue = partialEntries.reduce((acc, e) => acc + (e.paidAmount || 0), 0);
  const splitOneToManyValue = splitOneToMany.reduce((acc, e) => acc + e.transactionAmount, 0);
  const splitManyToOneValue = splitManyToOne.reduce((acc, e) => acc + e.invoiceAmount, 0);

  const totalReconciledValue = Math.round((reconciledTxValue + partialTxValue + splitOneToManyValue + splitManyToOneValue) * 100) / 100;
  const totalOpenBalance = Math.round((totalInvValue - totalReconciledValue) * 100) / 100;

  const matchedCount = matchedEntries.length;
  const totalProcessed = transactions.length;
  const totalReconciledEntriesCount = matchedCount + partialEntries.length + splitOneToMany.length + splitManyToOne.length;
  const overallMatchRatePercentage = totalProcessed > 0
    ? Math.round((totalReconciledEntriesCount / totalProcessed) * 100)
    : 0;

  const totalScoresSum = [...matchedEntries, ...partialEntries].reduce((acc, e) => acc + e.confidenceScore, 0);
  const averageConfidenceScore = (matchedEntries.length + partialEntries.length) > 0
    ? Math.round((totalScoresSum / (matchedEntries.length + partialEntries.length)) * 100) / 100
    : 0;

  const summary: LedgerSummary = {
    totalTransactionsCount: transactions.length,
    totalInvoicesCount: invoices.length,
    matchedCount: matchedEntries.length,
    partialCount: partialEntries.length,
    splitOneToManyCount: splitOneToMany.length,
    splitManyToOneCount: splitManyToOne.length,
    unmatchedTransactionsCount: unmatchedTransactions.length,
    unmatchedInvoicesCount: unmatchedInvoices.length,
    duplicateFlagsCount: duplicateFlags.length,
    totalTransactionValue: Math.round(totalTxValue * 100) / 100,
    totalInvoiceValue: Math.round(totalInvValue * 100) / 100,
    totalReconciledValue,
    totalOpenBalance: Math.max(0, totalOpenBalance),
    overallMatchRatePercentage,
    averageConfidenceScore,
    manualReviewQueueCount: reviewQueue.length,
  };

  logger.info(`[LEDGER] Audit ledger compiled: ${matchedEntries.length} matched, ${partialEntries.length} partial, ${splitOneToMany.length} split, ${unmatchedTransactions.length} unmatched tx, ${unmatchedInvoices.length} open inv`);

  return {
    ledgerId: `ledger_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    summary,
    matched: matchedEntries,
    partial: partialEntries,
    splitOneToMany,
    splitManyToOne,
    unmatchedTransactions,
    unmatchedInvoices,
    flaggedDuplicates: duplicateFlags,
    reviewQueue,
    candidateMatrices,
  };
}

function needsReview(recommendation: string, isDuplicate: boolean): boolean {
  return recommendation === 'MANUAL_REVIEW' || recommendation === 'REJECT' || isDuplicate;
}

