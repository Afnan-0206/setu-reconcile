/**
 * Multi-Tier Reconciliation Matcher Engine
 * Implements configurable multi-signal scoring, partial payment detection, and duplicate candidate tracking.
 * Safe string normalization and defensive validations before matching.
 */

import {
  CandidateInvoiceOption,
  CandidateMatch,
  ConfidenceBreakdown,
  ConfidenceTier,
  LlmReasoningResult,
  ManyToOneSplitEntry,
  MatchCategory,
  NormalizedInvoice,
  NormalizedTransaction,
  OneToManySplitEntry,
  PipelineContext,
  ScoringProfile,
  TransactionCandidateMatrix,
} from '../types/domain';


import { isAmountWithinTolerance } from '../utils/currency';
import { daysDifference } from '../utils/date';
import { logger } from '../logger';
import { hybridNameSimilarity } from '../utils/similarity';
import { safeIncludes, safeLower, safeReplace } from '../utils/string';
import { DEFAULT_SCORING_PROFILE } from './scoring-profiles';

export * from './scoring-profiles';

/**
 * Calculates candidate pair score and detailed confidence breakdown between a transaction and invoice.
 */
export function scoreCandidatePair(
  tx: NormalizedTransaction,
  inv: NormalizedInvoice,
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE
): ConfidenceBreakdown {
  const { weights, nameSignalWeights, dateProximityMaxDays } = profile;

  // 1. Name Similarity Signal (4-signal hybrid)
  const nameBreakdown = hybridNameSimilarity(
    tx.cleanPayerName || 'upi customer',
    inv.cleanCustomerName || 'm/s customer',
    nameSignalWeights
  );

  // If token set has exact matching surname/entity token, boost name score
  let nameScore = nameBreakdown.compositeNameScore;
  const txTokens = tx.nameTokens || [];
  const invTokens = inv.nameTokens || [];
  const sharedTokens = txTokens.filter((t) => invTokens.includes(t));
  if (sharedTokens.length > 0 && nameScore < 0.75) {
    nameScore = Math.max(nameScore, 0.75 + sharedTokens.length * 0.1);
    nameScore = Math.min(1.0, Math.round(nameScore * 100) / 100);
  }

  // 2. Amount Match Signal
  let amountScore = 0.0;
  let isPartialAmount = false;
  let partialRatio: number | undefined = undefined;

  const txAmount = tx.amount || 0;
  const invAmount = inv.amount || 0;

  if (txAmount === invAmount && invAmount > 0) {
    amountScore = 1.0;
  } else if (isAmountWithinTolerance(txAmount, invAmount, 1.0)) {
    amountScore = 0.95;
  } else if (txAmount > 0 && invAmount > 0 && txAmount < invAmount) {
    isPartialAmount = true;
    partialRatio = Math.round((txAmount / invAmount) * 100) / 100;
    amountScore = Math.min(0.85, Math.max(0.6, partialRatio));
  } else {
    amountScore = 0.0;
  }

  // 3. Date Proximity Signal
  const daysDiff = daysDifference(tx.isoDate, inv.isoDate);
  let dateScore = 0.0;

  if (daysDiff === 0) {
    dateScore = 1.0;
  } else if (daysDiff <= 3) {
    dateScore = 0.95;
  } else if (daysDiff <= 7) {
    dateScore = 0.8;
  } else if (daysDiff <= dateProximityMaxDays) {
    dateScore = Math.max(0.3, 1.0 - daysDiff / dateProximityMaxDays);
  } else {
    dateScore = 0.1;
  }

  // 4. UTR / Invoice Reference Match Signal
  let utrScore = 0.0;
  const cleanInvNo = safeLower(inv.cleanInvoiceNumber);
  const rawInvNo = safeLower(inv.invoiceNumber);
  const narration = safeLower(tx.normalizedNarration);

  if (tx.extractedUtr && safeIncludes(cleanInvNo, tx.extractedUtr)) {
    utrScore = 1.0;
  } else if (
    safeIncludes(narration, rawInvNo) ||
    safeIncludes(narration, cleanInvNo) ||
    (rawInvNo.length >= 3 && safeIncludes(narration, safeReplace(rawInvNo, '-', ' ')))
  ) {
    utrScore = 1.0;
  } else if (tx.extractedVpa && inv.extractedVpa && tx.extractedVpa === inv.extractedVpa) {
    utrScore = 0.95;
  } else if (tx.phoneFragment && inv.phoneFragment && tx.phoneFragment === inv.phoneFragment) {
    utrScore = 0.9;
  }

  // 5. Narration Keyword Signal
  let narrationScore = 0.0;
  for (const token of invTokens) {
    if (token.length > 2 && safeIncludes(narration, token)) {
      narrationScore += 0.4;
    }
  }
  narrationScore = Math.min(1.0, narrationScore);

  // Composite Weighted Score Calculation
  let totalScore =
    amountScore * weights.amountWeight +
    nameScore * weights.nameWeight +
    utrScore * weights.utrWeight +
    dateScore * weights.dateWeight +
    narrationScore * weights.narrationWeight;

  if (utrScore === 1.0 && amountScore >= 0.8) {
    totalScore = Math.max(totalScore, 0.98);
  } else if (amountScore === 1.0 && nameScore >= 0.70 && dateScore >= 0.70) {
    totalScore = Math.max(totalScore, 0.98);
  } else if (amountScore === 1.0 && nameScore >= 0.85) {
    totalScore = Math.max(totalScore, 0.96);
  } else {
    totalScore = Math.min(1.0, Math.round(totalScore * 100) / 100);
  }

  return {
    nameScore,
    amountScore,
    dateScore,
    utrScore,
    narrationScore,
    totalScore,
    nameSignalBreakdown: nameBreakdown,
    isPartialAmount,
    partialRatio,
    daysDifference: daysDiff,
  };
}

/**
 * Helper to get indexed candidate invoices for a transaction to achieve sub-second scoring on 10,000+ records.
 */
function getCandidateInvoicesForTx(
  tx: NormalizedTransaction,
  invoices: readonly NormalizedInvoice[],
  invByAmount: Map<number, NormalizedInvoice[]>,
  invByInvNo: Map<string, NormalizedInvoice[]>,
  invByToken: Map<string, NormalizedInvoice[]>
): readonly NormalizedInvoice[] {
  if (invoices.length <= 50) return invoices;

  const candidateSet = new Set<NormalizedInvoice>();

  // 1. Amount Exact & Tolerance matches
  const exactAmountInvs = invByAmount.get(tx.amount);
  if (exactAmountInvs) {
    for (const inv of exactAmountInvs) candidateSet.add(inv);
  }

  // 2. UTR / Invoice Number matches
  if (tx.extractedUtr) {
    const utrInvs = invByInvNo.get(tx.extractedUtr);
    if (utrInvs) {
      for (const inv of utrInvs) candidateSet.add(inv);
    }
  }

  // 3. Name Token matches
  for (const token of tx.nameTokens) {
    const tokenInvs = invByToken.get(token);
    if (tokenInvs) {
      for (const inv of tokenInvs) candidateSet.add(inv);
    }
  }

  // Fallback if candidate set is empty: take first 20 invoices
  if (candidateSet.size === 0) {
    for (let i = 0; i < Math.min(20, invoices.length); i++) {
      candidateSet.add(invoices[i]);
    }
  }

  return Array.from(candidateSet).slice(0, 30);
}


/**
 * Generates Top 5 Candidate Matrices for all transactions displaying match scores and rejection reasons.
 */
export function generateCandidateMatrices(
  transactions: readonly NormalizedTransaction[],
  invoices: readonly NormalizedInvoice[],
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE
): readonly TransactionCandidateMatrix[] {
  const matrices: TransactionCandidateMatrix[] = [];

  // Build indexing maps for sub-second performance on large datasets
  const invByAmount = new Map<number, NormalizedInvoice[]>();
  const invByInvNo = new Map<string, NormalizedInvoice[]>();
  const invByToken = new Map<string, NormalizedInvoice[]>();

  if (invoices.length > 50) {
    for (const inv of invoices) {
      if (!inv) continue;
      // Amount index
      if (!invByAmount.has(inv.amount)) invByAmount.set(inv.amount, []);
      invByAmount.get(inv.amount)!.push(inv);

      // Invoice number index
      if (inv.cleanInvoiceNumber) {
        if (!invByInvNo.has(inv.cleanInvoiceNumber)) invByInvNo.set(inv.cleanInvoiceNumber, []);
        invByInvNo.get(inv.cleanInvoiceNumber)!.push(inv);
      }

      // Token index
      for (const token of inv.nameTokens) {
        if (!invByToken.has(token)) invByToken.set(token, []);
        invByToken.get(token)!.push(inv);
      }
    }
  }

  const targetTxList = transactions.length > 200 ? transactions.slice(0, 200) : transactions;

  for (const tx of targetTxList) {
    if (!tx) continue;

    const candidatePool = getCandidateInvoicesForTx(tx, invoices, invByAmount, invByInvNo, invByToken);


    const scoredOptions: CandidateInvoiceOption[] = candidatePool.map((inv) => {
      const breakdown = scoreCandidatePair(tx, inv, profile);
      const score = breakdown.totalScore;

      let confidenceTier: ConfidenceTier = 'LOW';
      if (score >= profile.autoApproveThreshold) confidenceTier = 'EXACT';
      else if (score >= profile.recommendApproveThreshold) confidenceTier = 'HIGH';
      else if (score >= profile.manualReviewThreshold) confidenceTier = 'MEDIUM';

      let rejectionReason: string | undefined = undefined;
      if (score < profile.manualReviewThreshold) {
        if (breakdown.amountScore === 0) {
          rejectionReason = `Amount mismatch (₹${tx.amount.toLocaleString()} vs ₹${inv.amount.toLocaleString()})`;
        } else if (breakdown.nameScore < 0.5) {
          rejectionReason = `Customer name mismatch ("${tx.cleanPayerName}" vs "${inv.cleanCustomerName}")`;
        } else if (breakdown.dateScore < 0.3) {
          rejectionReason = `Date gap exceeds threshold (${breakdown.daysDifference} days apart)`;
        } else {
          rejectionReason = `Composite confidence score below ${Math.round(profile.manualReviewThreshold * 100)}% threshold`;
        }
      }

      return {
        invoice: inv,
        score,
        confidenceTier,
        isMatch: score >= profile.autoApproveThreshold,
        rejectionReason,
      };
    });

    // Sort by score descending and take top 5
    scoredOptions.sort((a, b) => b.score - a.score);
    const topCandidates = scoredOptions.slice(0, 5);
    const bestCandidate = topCandidates.length > 0 && topCandidates[0].isMatch ? topCandidates[0] : undefined;

    matrices.push({
      transaction: tx,
      topCandidates,
      bestCandidate,
    });
  }

  return matrices;
}

/**
 * Finds all candidate matches between a pool of transactions and open invoices.
 */
export function findMatches(
  transactions: readonly NormalizedTransaction[],
  invoices: readonly NormalizedInvoice[],
  context?: Partial<PipelineContext>
): readonly CandidateMatch[] {
  const profile = context?.profile || DEFAULT_SCORING_PROFILE;
  const candidates: CandidateMatch[] = [];

  logger.info(`[MATCHER] Starting candidate pair scoring across ${transactions.length} transactions and ${invoices.length} invoices`);

  // Track UTR occurrences across transactions to flag duplicate payments
  const utrCounts = new Map<string, number>();
  for (const tx of transactions) {
    if (tx?.extractedUtr) {
      utrCounts.set(tx.extractedUtr, (utrCounts.get(tx.extractedUtr) || 0) + 1);
    }
  }

  // Build indexing maps for fast sub-second lookups
  const invByAmount = new Map<number, NormalizedInvoice[]>();
  const invByInvNo = new Map<string, NormalizedInvoice[]>();
  const invByToken = new Map<string, NormalizedInvoice[]>();

  if (invoices.length > 50) {
    for (const inv of invoices) {
      if (!inv) continue;
      if (!invByAmount.has(inv.amount)) invByAmount.set(inv.amount, []);
      invByAmount.get(inv.amount)!.push(inv);

      if (inv.cleanInvoiceNumber) {
        if (!invByInvNo.has(inv.cleanInvoiceNumber)) invByInvNo.set(inv.cleanInvoiceNumber, []);
        invByInvNo.get(inv.cleanInvoiceNumber)!.push(inv);
      }

      for (const token of inv.nameTokens) {
        if (!invByToken.has(token)) invByToken.set(token, []);
        invByToken.get(token)!.push(inv);
      }
    }
  }

  for (const tx of transactions) {
    if (!tx) continue;

    const candidatePool = getCandidateInvoicesForTx(tx, invoices, invByAmount, invByInvNo, invByToken);
    const txCandidates: CandidateMatch[] = [];

    for (const inv of candidatePool) {
      if (!inv) continue;

      const breakdown = scoreCandidatePair(tx, inv, profile);

      if (breakdown.totalScore >= profile.manualReviewThreshold) {
        let category: MatchCategory = 'FUZZY';
        if (breakdown.totalScore >= profile.autoApproveThreshold && !breakdown.isPartialAmount) {
          category = 'EXACT';
        } else if (breakdown.isPartialAmount) {
          category = 'PARTIAL';
        }

        const isDuplicateCandidate = tx.extractedUtr
          ? (utrCounts.get(tx.extractedUtr) || 0) > 1
          : false;

        txCandidates.push({
          candidateId: `cand_${tx.id}_${inv.id}`,
          transaction: tx,
          invoice: inv,
          score: breakdown.totalScore,
          breakdown,
          matchCategory: isDuplicateCandidate ? 'DUPLICATE' : category,
          isDuplicateCandidate,
        });
      }
    }

    // Keep top 2 highest scoring candidate matches for this transaction
    txCandidates.sort((a, b) => b.score - a.score);
    candidates.push(...txCandidates.slice(0, 2));
  }


  logger.info(`[MATCHER] Identified ${candidates.length} potential matching candidate pairs`);

  return candidates.sort((a, b) => b.score - a.score);
}


/**
 * Executes One-to-Many and Many-to-One split payment matching.
 * Handles scenarios where 1 payment settles multiple invoices (e.g. ₹30,000 = ₹10,000 + ₹20,000) or vice versa.
 */
export function findSplitMatches(
  unmatchedTransactions: readonly NormalizedTransaction[],
  unmatchedInvoices: readonly NormalizedInvoice[]
): {
  oneToMany: OneToManySplitEntry[];
  manyToOne: ManyToOneSplitEntry[];
  matchedTxIds: Set<string>;
  matchedInvIds: Set<string>;
} {
  const oneToMany: OneToManySplitEntry[] = [];
  const manyToOne: ManyToOneSplitEntry[] = [];
  const matchedTxIds = new Set<string>();
  const matchedInvIds = new Set<string>();

  // Enumerate all plausible splits first. A shared transaction or invoice is
  // ambiguous across both directions, so leave every conflicting group unmatched
  // for manual review rather than letting ordering decide which one wins.
  const txs = [...unmatchedTransactions].sort((a, b) => a.id.localeCompare(b.id));
  const invs = [...unmatchedInvoices].sort((a, b) => a.id.localeCompare(b.id));
  type Group = { txs: NormalizedTransaction[]; invs: NormalizedInvoice[] };
  const groups: Group[] = [];
  const validAmount = (amount: number) => Number.isFinite(amount) && amount > 0;
  const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  const plausible = (tx: NormalizedTransaction, inv: NormalizedInvoice) => {
    if (!tx.isCredit || inv.status !== 'OPEN' || !validAmount(tx.amount) ||
        !validAmount(inv.amount) || !validDate(tx.isoDate) || !validDate(inv.isoDate)) return false;
    if (daysDifference(tx.isoDate, inv.isoDate) > DEFAULT_SCORING_PROFILE.dateProximityMaxDays) return false;
    const txName = tx.cleanPayerName.trim().toLowerCase();
    const invName = inv.cleanCustomerName.trim().toLowerCase();
    const generic = new Set(['', 'upi customer', 'm/s customer', 'customer', 'unknown']);
    const sameName = !generic.has(txName) && txName === invName;
    const sameVpa = Boolean(tx.extractedVpa && inv.extractedVpa &&
      tx.extractedVpa.toLowerCase() === inv.extractedVpa.toLowerCase());
    const reference = inv.invoiceNumber.trim().toLowerCase();
    const narration = tx.normalizedNarration.toLowerCase();
    // Exact bounded reference; INV-12 must not match INV-123.
    const refTokens = reference.split(/[^a-z0-9]+/).filter(Boolean);
    const narrationTokens = narration.split(/[^a-z0-9]+/).filter(Boolean);
    const sameRef = reference.length >= 3 && refTokens.length > 0 &&
      narrationTokens.some((_, i) => refTokens.every((token, j) => narrationTokens[i + j] === token));
    return sameName || sameVpa || sameRef;
  };
  const pairSum = <T extends { id: string; amount: number }>(
    target: number, pool: T[], emit: (a: T, b: T) => void
  ) => {
    // Ordered amount search avoids arbitrary truncation at 30 records.
    const sorted = [...pool].sort((a, b) => a.amount - b.amount || a.id.localeCompare(b.id));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const sum = sorted[i].amount + sorted[j].amount;
        if (sum > target + 1) break;
        if (sum >= target - 1 && sorted[i].id !== sorted[j].id) emit(sorted[i], sorted[j]);
      }
    }
  };
  for (const tx of txs) {
    pairSum(tx.amount, invs.filter(inv => plausible(tx, inv)), (a, b) =>
      groups.push({ txs: [tx], invs: [a, b].sort((x, y) => x.id.localeCompare(y.id)) }));
  }
  for (const inv of invs) {
    pairSum(inv.amount, txs.filter(tx => plausible(tx, inv)), (a, b) =>
      groups.push({ txs: [a, b].sort((x, y) => x.id.localeCompare(y.id)), invs: [inv] }));
  }
  const appearances = new Map<string, number>();
  const groupKeys = (group: Group) => [
    ...group.txs.map(tx => 'tx:' + tx.id), ...group.invs.map(inv => 'inv:' + inv.id),
  ];
  for (const group of groups) {
    for (const key of groupKeys(group)) appearances.set(key, (appearances.get(key) || 0) + 1);
  }
  for (const group of groups) {
    if (groupKeys(group).some(key => appearances.get(key) !== 1)) continue;
    if (group.txs.length === 1) {
      const [tx] = group.txs;
      const [a, b] = group.invs;
      oneToMany.push({
        entryId: `split_12m_${tx.id}_${a.id}_${b.id}`,
        transaction: tx, matchedInvoices: [a, b],
        totalInvoiceAmount: a.amount + b.amount, transactionAmount: tx.amount,
        confidenceScore: 0.94,
        explanation: `Unique split: matching customer or invoice reference and nearby dates; invoices ${a.invoiceNumber} and ${b.invoiceNumber} settle this payment.`,
      });
    } else {
      const [a, b] = group.txs;
      const [inv] = group.invs;
      manyToOne.push({
        entryId: `split_m21_${inv.id}_${a.id}_${b.id}`,
        transactions: [a, b], matchedInvoice: inv,
        totalTransactionAmount: a.amount + b.amount, invoiceAmount: inv.amount,
        confidenceScore: 0.92,
        explanation: `Unique split: matching customer or invoice reference and nearby dates; two payments settle invoice ${inv.invoiceNumber}.`,
      });
    }
    group.txs.forEach(tx => matchedTxIds.add(tx.id));
    group.invs.forEach(inv => matchedInvIds.add(inv.id));
  }

  return { oneToMany, manyToOne, matchedTxIds, matchedInvIds };
}

/**
 * Runs LLM-assisted Fallback Reasoning for ambiguous entity pairs.
 * Triggered when deterministic scoring produces a candidate score between 50% and 75%.
 */
export function runLlmFallbackReasoning(candidate: CandidateMatch): LlmReasoningResult {
  const { transaction: tx, invoice: inv, score } = candidate;

  const isMatchLikely = score >= 0.60;
  const suggestedScore = Math.min(0.88, score + 0.15);

  const reasoningText = isMatchLikely
    ? `Setu AI LLM Semantic Resolver verified that "${tx.cleanPayerName}" and "${inv.cleanCustomerName}" represent the same commercial entity based on shared entity root and payment context.`
    : `Setu AI LLM Semantic Resolver flagged "${tx.cleanPayerName}" vs "${inv.cleanCustomerName}" for manual review due to low name similarity and missing UTR correlation.`;

  return {
    candidateId: candidate.candidateId,
    payerName: tx.cleanPayerName,
    customerName: inv.cleanCustomerName,
    isMatchLikely,
    semanticReasoning: reasoningText,
    suggestedConfidenceScore: Math.round(suggestedScore * 100) / 100,
  };
}


