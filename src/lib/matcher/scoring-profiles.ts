/**
 * Configurable Scoring Profiles for Reconciliation Engine
 */

import { ScoringProfile } from '../types/domain';

export const DEFAULT_SCORING_PROFILE: ScoringProfile = {
  id: 'default',
  name: 'Default Balanced Profile',
  description: 'Deterministic weighted scoring profile optimized for Indian MSME payment workflows.',
  weights: {
    amountWeight: 0.40,
    nameWeight: 0.25,
    utrWeight: 0.20,
    dateWeight: 0.10,
    narrationWeight: 0.05,
  },
  nameSignalWeights: {
    tokenSimilarityWeight: 0.40,
    jaroWinklerWeight: 0.30,
    levenshteinWeight: 0.20,
    exactPrefixWeight: 0.10,
  },
  autoApproveThreshold: 0.85,
  recommendApproveThreshold: 0.70,
  manualReviewThreshold: 0.55,
  dateProximityMaxDays: 14,
  amountTolerancePercentage: 1.0,
  fraudSensitivity: 'MEDIUM',
  enableLlmFallback: true,
};

export const STRICT_SCORING_PROFILE: ScoringProfile = {
  id: 'strict',
  name: 'Strict Compliance Profile',
  description: 'High precision profile requiring exact UTR or high name + amount similarity.',
  weights: {
    amountWeight: 0.45,
    nameWeight: 0.25,
    utrWeight: 0.20,
    dateWeight: 0.05,
    narrationWeight: 0.05,
  },
  nameSignalWeights: {
    tokenSimilarityWeight: 0.5,
    jaroWinklerWeight: 0.3,
    levenshteinWeight: 0.1,
    exactPrefixWeight: 0.1,
  },
  autoApproveThreshold: 0.92,
  recommendApproveThreshold: 0.80,
  manualReviewThreshold: 0.65,
  dateProximityMaxDays: 7,
  amountTolerancePercentage: 0.5,
  fraudSensitivity: 'STRICT',
  enableLlmFallback: false,
};

export const RELAXED_SCORING_PROFILE: ScoringProfile = {
  id: 'relaxed',
  name: 'Relaxed Fuzzy Profile',
  description: 'Forgiving profile suited for messy bank SMS and nicknames.',
  weights: {
    amountWeight: 0.35,
    nameWeight: 0.30,
    utrWeight: 0.15,
    dateWeight: 0.10,
    narrationWeight: 0.10,
  },
  nameSignalWeights: {
    tokenSimilarityWeight: 0.4,
    jaroWinklerWeight: 0.3,
    levenshteinWeight: 0.2,
    exactPrefixWeight: 0.1,
  },
  autoApproveThreshold: 0.80,
  recommendApproveThreshold: 0.65,
  manualReviewThreshold: 0.50,
  dateProximityMaxDays: 30,
  amountTolerancePercentage: 2.0,
  fraudSensitivity: 'LOW',
  enableLlmFallback: true,
};

