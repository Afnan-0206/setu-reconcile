/**
 * Reviewer Agent Module
 * Generates structured rationale signals, human-readable bulleted explanations, risk levels, and review recommendations.
 * Stage logging and safe string operations.
 */

import {
  CandidateMatch,
  ConfidenceTier,
  MatchReason,
  MatchSignal,
  ReconciliationResult,
  ReviewItem,
  ReviewQueueReasonCode,
  ReviewRecommendation,
  RiskLevel,
  ScoringProfile,
} from '../types/domain';

import { formatCurrencyINR } from '../utils/currency';
import { logger } from '../logger';
import { DEFAULT_SCORING_PROFILE } from '../matcher/scoring-profiles';

/**
 * Reviews a candidate match and generates structured signals, explanations, risk level, and recommendation.
 */
export function reviewCandidate(
  candidate: CandidateMatch,
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE
): ReconciliationResult {
  const { score, breakdown, transaction: tx, invoice: inv } = candidate;
  const { weights } = profile;

  // 1. Construct Structured Match Signals
  const signals: MatchSignal[] = [
    {
      signalName: 'Name Similarity',
      score: breakdown.nameScore,
      weight: weights.nameWeight,
      weightedContribution: Math.round(breakdown.nameScore * weights.nameWeight * 100) / 100,
      description: `Hybrid similarity between "${tx.cleanPayerName}" and "${inv.cleanCustomerName}" is ${Math.round(breakdown.nameScore * 100)}%`,
    },
    {
      signalName: 'Amount Match',
      score: breakdown.amountScore,
      weight: weights.amountWeight,
      weightedContribution: Math.round(breakdown.amountScore * weights.amountWeight * 100) / 100,
      description: breakdown.isPartialAmount
        ? `Partial Payment: ${formatCurrencyINR(tx.amount)} of ${formatCurrencyINR(inv.amount)} (${Math.round((breakdown.partialRatio || 0) * 100)}%)`
        : `Amount match (${formatCurrencyINR(tx.amount)})`,
    },
    {
      signalName: 'Date Proximity',
      score: breakdown.dateScore,
      weight: weights.dateWeight,
      weightedContribution: Math.round(breakdown.dateScore * weights.dateWeight * 100) / 100,
      description: breakdown.daysDifference === 0 ? 'Same day payment' : `Transaction occurred ${breakdown.daysDifference} day(s) apart`,
    },
    {
      signalName: 'UTR / Reference Match',
      score: breakdown.utrScore,
      weight: weights.utrWeight,
      weightedContribution: Math.round(breakdown.utrScore * weights.utrWeight * 100) / 100,
      description: breakdown.utrScore === 1.0 ? `Exact UTR/Ref tag matched (${tx.extractedUtr || inv.invoiceNumber})` : 'No explicit UTR tag',
    },
  ];

  // 2. Build Structured Reasons & Bulleted Explanations
  const reasons: MatchReason[] = [];
  const explanations: string[] = [];

  if (breakdown.utrScore === 1.0) {
    reasons.push({
      code: 'UTR_EXACT_MATCH',
      title: 'UTR Reference Match',
      description: `Explicit UTR or Invoice Number tag matched (${tx.extractedUtr || inv.invoiceNumber})`,
      isPositive: true,
      impactScore: 0.4,
    });
    explanations.push(`Explicit UTR/Invoice reference tag matched (${tx.extractedUtr || inv.invoiceNumber})`);
  }

  if (tx.amount === inv.amount && inv.amount > 0) {
    reasons.push({
      code: 'AMOUNT_EXACT_MATCH',
      title: 'Amount Exactly Matched',
      description: `Transaction amount exactly matches invoice total (${formatCurrencyINR(tx.amount)})`,
      isPositive: true,
      impactScore: 0.35,
    });
    explanations.push(`Amount exactly matches (${formatCurrencyINR(tx.amount)})`);
  } else if (breakdown.isPartialAmount) {
    reasons.push({
      code: 'AMOUNT_PARTIAL_PAYMENT',
      title: 'Partial Payment Detected',
      description: `Transaction is a partial payment of ${formatCurrencyINR(tx.amount)} against invoice total ${formatCurrencyINR(inv.amount)}`,
      isPositive: true,
      impactScore: 0.25,
    });
    explanations.push(`Partial Payment: ${formatCurrencyINR(tx.amount)} paid towards ${formatCurrencyINR(inv.amount)} invoice`);
  }

  if (breakdown.nameScore >= 0.85) {
    reasons.push({
      code: 'NAME_HIGH_SIMILARITY',
      title: 'High Name Similarity',
      description: `Customer name similarity score is ${Math.round(breakdown.nameScore * 100)}% ("${tx.cleanPayerName}" ↔ "${inv.cleanCustomerName}")`,
      isPositive: true,
      impactScore: 0.3,
    });
    explanations.push(`Customer name similarity ${Math.round(breakdown.nameScore * 100)}% ("${tx.cleanPayerName}" ↔ "${inv.cleanCustomerName}")`);
  } else if (breakdown.nameScore >= 0.6) {
    reasons.push({
      code: 'NAME_MODERATE_SIMILARITY',
      title: 'Moderate Name Similarity',
      description: `Fuzzy customer name similarity ${Math.round(breakdown.nameScore * 100)}%`,
      isPositive: true,
      impactScore: 0.15,
    });
    explanations.push(`Fuzzy customer name similarity ${Math.round(breakdown.nameScore * 100)}%`);
  }

  if (breakdown.daysDifference === 0) {
    reasons.push({
      code: 'DATE_SAME_DAY',
      title: 'Same Day Transaction',
      description: 'Transaction occurred on the exact date of the invoice',
      isPositive: true,
      impactScore: 0.15,
    });
    explanations.push('Transaction occurred on invoice issue date');
  } else if (breakdown.daysDifference <= 3) {
    reasons.push({
      code: 'DATE_CLOSE_PROXIMITY',
      title: 'Close Date Proximity',
      description: `Transaction occurred within ${breakdown.daysDifference} day(s) of invoice`,
      isPositive: true,
      impactScore: 0.1,
    });
    explanations.push(`Transaction occurred within ${breakdown.daysDifference} day(s) of invoice`);
  }

  if (candidate.isDuplicateCandidate) {
    reasons.push({
      code: 'DUPLICATE_UTR_FLAG',
      title: 'Duplicate UTR Detected',
      description: 'Bank UTR reference has been seen in multiple transactions',
      isPositive: false,
      impactScore: -0.3,
    });
    explanations.push('⚠️ Duplicate Bank UTR detected across multiple records');
  }

  // 3. Determine Confidence Tier, Risk Level, Recommendation, and Review Queue Item
  let confidenceTier: ConfidenceTier = 'LOW';
  let riskLevel: RiskLevel = 'HIGH';
  let recommendation: ReviewRecommendation = 'MANUAL_REVIEW';
  let reviewItem: ReviewItem | undefined = undefined;

  if (score >= profile.autoApproveThreshold && !candidate.isDuplicateCandidate) {
    confidenceTier = 'EXACT';
    riskLevel = 'LOW';
    recommendation = 'AUTO_APPROVE';
  } else if (score >= profile.recommendApproveThreshold && !candidate.isDuplicateCandidate) {
    confidenceTier = 'HIGH';
    riskLevel = 'LOW';
    recommendation = 'RECOMMEND_APPROVE';
  } else if (score >= profile.manualReviewThreshold || candidate.isDuplicateCandidate) {
    confidenceTier = 'MEDIUM';
    riskLevel = candidate.isDuplicateCandidate ? 'HIGH' : 'MEDIUM';
    recommendation = 'MANUAL_REVIEW';

    let reasonCode: ReviewQueueReasonCode = 'NAME_AMBIGUITY';
    let reasonTitle = 'Name Ambiguity';
    let reasonDescription = `Fuzzy customer name match (${Math.round(breakdown.nameScore * 100)}%) requires auditor confirmation`;

    if (candidate.isDuplicateCandidate) {
      reasonCode = 'DUPLICATE_UTR';
      reasonTitle = 'Duplicate UTR Flag';
      reasonDescription = `Bank UTR reference (${tx.extractedUtr}) appears across multiple transactions`;
    } else if (breakdown.amountScore === 0) {
      reasonCode = 'AMOUNT_MISMATCH';
      reasonTitle = 'Amount Mismatch';
      reasonDescription = `Transaction amount ₹${tx.amount.toLocaleString()} does not match invoice total ₹${inv.amount.toLocaleString()}`;
    } else if (breakdown.daysDifference > profile.dateProximityMaxDays) {
      reasonCode = 'DATE_OUTSIDE_THRESHOLD';
      reasonTitle = 'Date Outside Threshold';
      reasonDescription = `Payment date is ${breakdown.daysDifference} days apart from invoice issue date`;
    } else if (breakdown.utrScore === 0) {
      reasonCode = 'MISSING_UTR';
      reasonTitle = 'Missing Bank UTR Tag';
      reasonDescription = 'No explicit bank UTR reference tag was matched in transaction narration';
    }

    reviewItem = {
      reviewId: `rev_${candidate.candidateId}`,
      candidate,
      reasonCode,
      reasonTitle,
      reasonDescription,
      suggestedAction: 'MANUAL_REVIEW',
    };
  } else {
    confidenceTier = 'LOW';
    riskLevel = 'HIGH';
    recommendation = 'REJECT';

    reviewItem = {
      reviewId: `rev_${candidate.candidateId}`,
      candidate,
      reasonCode: 'AMOUNT_MISMATCH',
      reasonTitle: 'Low Match Score Rejection',
      reasonDescription: `Candidate match score ${Math.round(score * 100)}% fell below minimum threshold`,
      suggestedAction: 'REJECT',
    };
  }

  return {
    resultId: `res_${candidate.candidateId}`,
    candidate,
    confidenceScore: score,
    confidenceTier,
    riskLevel,
    recommendation,
    signals,
    reasons,
    humanReadableExplanation: explanations,
    needsManualReview: recommendation === 'MANUAL_REVIEW' || recommendation === 'REJECT',
    reviewItem,
  };
}


/**
 * Reviews an entire list of candidate matches.
 */
export function reviewAllCandidates(
  candidates: readonly CandidateMatch[],
  profile: ScoringProfile = DEFAULT_SCORING_PROFILE
): readonly ReconciliationResult[] {
  logger.info(`[REVIEWER] Reviewing ${candidates.length} candidate pairs to determine risk tiers and recommendations`);
  const results = candidates.map((c) => reviewCandidate(c, profile));
  logger.info(`[REVIEWER] Completed review: ${results.filter((r) => r.recommendation === 'AUTO_APPROVE').length} auto-approved`);
  return results;
}
