/**
 * String Similarity Algorithms
 * Implementation of Levenshtein, Jaro-Winkler, Token-Set, and 4-Signal Hybrid Name Similarity.
 * Null-safe string operations throughout.
 */

import { NameSignalBreakdown, NameSignalWeights } from '../types/domain';
import { extractNameTokens, safeLower, safeStartsWith, safeTrim } from './string';

/**
 * Calculates Levenshtein Edit Distance matrix between two strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  const strA = safeTrim(a);
  const strB = safeTrim(b);

  if (!strA) return strB ? strB.length : 0;
  if (!strB) return strA.length;

  const matrix: number[][] = [];

  for (let i = 0; i <= strB.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= strA.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= strB.length; i++) {
    for (let j = 1; j <= strA.length; j++) {
      if (strB.charAt(i - 1) === strA.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[strB.length][strA.length];
}

/**
 * Calculates normalized Levenshtein Similarity ratio in range [0.0, 1.0].
 */
export function levenshteinSimilarity(a: string, b: string): number {
  const strA = safeLower(a);
  const strB = safeLower(b);

  if (strA === strB) return 1.0;
  if (!strA || !strB) return 0.0;

  const maxLength = Math.max(strA.length, strB.length);
  if (maxLength === 0) return 1.0;

  const distance = levenshteinDistance(strA, strB);
  return Math.max(0, 1.0 - distance / maxLength);
}

/**
 * Calculates Jaro-Winkler Distance similarity in range [0.0, 1.0].
 */
export function jaroWinklerSimilarity(s1: string, s2: string): number {
  const str1 = safeLower(s1);
  const str2 = safeLower(s2);

  if (str1 === str2) return 1.0;
  if (!str1 || !str2) return 0.0;

  const len1 = str1.length;
  const len2 = str2.length;

  const matchWindow = Math.floor(Math.max(len1, len2) / 2) - 1;
  const matches1 = new Array(len1).fill(false);
  const matches2 = new Array(len2).fill(false);

  let matches = 0;
  let transpositions = 0;

  for (let i = 0; i < len1; i++) {
    const start = Math.max(0, i - matchWindow);
    const end = Math.min(i + matchWindow + 1, len2);

    for (let j = start; j < end; j++) {
      if (matches2[j] || str1[i] !== str2[j]) continue;
      matches1[i] = true;
      matches2[j] = true;
      matches++;
      break;
    }
  }

  if (matches === 0) return 0.0;

  let k = 0;
  for (let i = 0; i < len1; i++) {
    if (!matches1[i]) continue;
    while (!matches2[k]) k++;
    if (str1[i] !== str2[k]) transpositions++;
    k++;
  }

  const jaro =
    (matches / len1 + matches / len2 + (matches - transpositions / 2) / matches) / 3;

  // Winkler prefix scaling (up to 4 characters prefix bonus)
  let prefix = 0;
  const maxPrefix = 4;
  for (let i = 0; i < Math.min(len1, len2, maxPrefix); i++) {
    if (str1[i] === str2[i]) prefix++;
    else break;
  }

  const p = 0.1; // Standard scaling factor
  return jaro + prefix * p * (1 - jaro);
}

/**
 * Calculates Token-Set Jaccard Overlap similarity between name token sets.
 * Handles inverted order Indian names (e.g. "Rahul Sharma" vs "Sharma Rahul").
 */
export function tokenSetSimilarity(name1: string, name2: string): number {
  const tokens1 = extractNameTokens(name1);
  const tokens2 = extractNameTokens(name2);

  if (tokens1.length === 0 || tokens2.length === 0) return 0.0;

  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);

  let intersectionCount = 0;
  for (const token of set1) {
    if (set2.has(token)) {
      intersectionCount++;
    } else {
      // Check fuzzy token match for minor misspellings
      for (const t2 of set2) {
        if (levenshteinSimilarity(token, t2) >= 0.85) {
          intersectionCount += 0.85;
          break;
        }
      }
    }
  }

  const unionCount = set1.size + set2.size - intersectionCount;
  return unionCount === 0 ? 1.0 : Math.min(1.0, intersectionCount / unionCount);
}

/**
 * Checks exact prefix or initials matching (e.g. "R. Sharma" vs "Rahul Sharma").
 */
export function exactPrefixSimilarity(name1: string, name2: string): number {
  const t1 = extractNameTokens(name1);
  const t2 = extractNameTokens(name2);

  if (t1.length === 0 || t2.length === 0) return 0.0;

  const first1 = t1[0];
  const first2 = t2[0];

  if (safeStartsWith(first1, first2) || safeStartsWith(first2, first1)) {
    return 1.0;
  }

  return 0.0;
}

const DEFAULT_NAME_SIGNAL_WEIGHTS: NameSignalWeights = {
  tokenSimilarityWeight: 0.4,
  jaroWinklerWeight: 0.3,
  levenshteinWeight: 0.2,
  exactPrefixWeight: 0.1,
};

/**
 * Multi-Signal Hybrid Name Similarity Engine.
 * Combines Token Similarity (40%), Jaro-Winkler (30%), Levenshtein (20%), and Exact Prefix (10%).
 */
export function hybridNameSimilarity(
  name1: string,
  name2: string,
  weights: NameSignalWeights = DEFAULT_NAME_SIGNAL_WEIGHTS
): NameSignalBreakdown {
  const tokenScore = tokenSetSimilarity(name1, name2);
  const jaroScore = jaroWinklerSimilarity(name1, name2);
  const levScore = levenshteinSimilarity(name1, name2);
  const prefixScore = exactPrefixSimilarity(name1, name2);

  const compositeScore =
    tokenScore * weights.tokenSimilarityWeight +
    jaroScore * weights.jaroWinklerWeight +
    levScore * weights.levenshteinWeight +
    prefixScore * weights.exactPrefixWeight;

  return {
    tokenSimilarityScore: Math.round(tokenScore * 100) / 100,
    jaroWinklerScore: Math.round(jaroScore * 100) / 100,
    levenshteinScore: Math.round(levScore * 100) / 100,
    exactPrefixScore: Math.round(prefixScore * 100) / 100,
    compositeNameScore: Math.round(compositeScore * 100) / 100,
  };
}
