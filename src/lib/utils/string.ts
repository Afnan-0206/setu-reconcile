/**
 * String Normalization & Tokenization Utilities
 * Specialized for Indian MSME payment narrations, UPI handles, and business names.
 * Robust null-safe string helpers preventing TypeError runtime exceptions.
 */

/**
 * Safely converts any value to a trimmed string.
 * Returns "" if null or undefined.
 */
export function normalizeString(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

/**
 * Safely converts any value to uppercase trimmed string.
 */
export function safeUpper(value: unknown): string {
  return String(value ?? '').toUpperCase().trim();
}

/**
 * Safely converts any value to lowercase trimmed string.
 */
export function safeLower(value: unknown): string {
  return String(value ?? '').toLowerCase().trim();
}

/**
 * Safely trims any value.
 */
export function safeTrim(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * Safely replaces patterns in any value.
 */
export function safeReplace(
  value: unknown,
  pattern: string | RegExp,
  replacement: string
): string {
  return String(value ?? '').replace(pattern, replacement);
}

/**
 * Safely checks if a string includes a search substring (case-insensitive by default).
 */
export function safeIncludes(value: unknown, searchString: string): boolean {
  if (!searchString) return false;
  return safeLower(value).includes(safeLower(searchString));
}

/**
 * Safely splits any value by separator.
 */
export function safeSplit(value: unknown, separator: string | RegExp): string[] {
  return String(value ?? '').split(separator);
}

/**
 * Safely matches a regex against any value.
 */
export function safeMatch(value: unknown, regexp: RegExp): RegExpMatchArray | null {
  return String(value ?? '').match(regexp);
}

/**
 * Safely checks if a string starts with a prefix.
 */
export function safeStartsWith(value: unknown, searchString: string): boolean {
  return safeLower(value).startsWith(safeLower(searchString));
}

/**
 * Safely checks if a string ends with a suffix.
 */
export function safeEndsWith(value: unknown, searchString: string): boolean {
  return safeLower(value).endsWith(safeLower(searchString));
}

// Noise words in Indian UPI narrations & bank descriptions
const NOISE_WORDS = new Set([
  'UPI',
  'UPIARR',
  'PAYMENT',
  'TRANSFER',
  'BANK',
  'GPAY',
  'GOOGLEPAY',
  'PAYTM',
  'PHONEPE',
  'BHIM',
  'AXIS',
  'ICICI',
  'HDFC',
  'SBI',
  'KOTAK',
  'REF',
  'NO',
  'RRN',
  'UTR',
  'PAID',
  'TO',
  'FROM',
  'BY',
  'FOR',
  'TXN',
  'BILL',
  'SETTLEMENT',
  'CUSTOMER',
  'PARTY',
  'BULK',
  'CLIENT',
  'TEST',
  'NAME',
]);


// Indian business honorifics and legal prefixes/suffixes
const INDIAN_BUSINESS_PREFIXES = [
  /\b(m\/s|m\/s\.|messrs|messers|shree|shri|smt|mr|mrs|dr|ms)\b/gi,
  /\b(pvt|private|ltd|limited|llp|inc|co|company|corp|corporation|traders|enterprise|enterprises|agency|agencies|store|stores|digital|press|hardware|electronics|textiles)\b/gi,
];

/**
 * Strips emojis and non-alphanumeric/non-Devanagari symbols from text.
 */
export function stripEmojisAndSpecialChars(input: unknown): string {
  const str = safeTrim(input);
  if (!str) return '';
  // Retains ASCII letters, numbers, spaces, and Devanagari Unicode block (\u0900-\u097F)
  return str.replace(/[^\w\s\u0900-\u097F]/gi, ' ').trim();
}

/**
 * Cleans Indian business names by removing honorifics, legal suffixes, and extra spaces.
 */
export function cleanPayerName(input: unknown): string {
  const str = safeTrim(input);
  if (!str) return '';

  let cleaned = safeLower(str);

  // Strip emojis and non-alphanumeric characters
  cleaned = stripEmojisAndSpecialChars(cleaned);

  // Strip Indian business honorifics and legal prefixes
  for (const regex of INDIAN_BUSINESS_PREFIXES) {
    cleaned = cleaned.replace(regex, ' ');
  }

  // Collapse whitespace
  return cleaned.replace(/\s+/g, ' ').trim();
}

/**
 * Extracts meaningful tokens from a name string, ignoring common noise words.
 */
export function extractNameTokens(input: unknown): string[] {
  const str = safeTrim(input);
  if (!str) return [];

  const cleaned = cleanPayerName(str);
  return safeSplit(cleaned, /\s+/)
    .map((token) => safeTrim(token))
    .filter((token) => token.length > 1 && !NOISE_WORDS.has(safeUpper(token)));
}

/**
 * Regex extract 12-digit Indian Bank UTR / RRN numbers (e.g., 420918274092 or UTR420918274092).
 */
export function extractUtr(text: unknown): string | undefined {
  const str = safeTrim(text);
  if (!str) return undefined;

  // Match 12 consecutive digits or UTR/RRN prefix followed by 12 digits
  const utrMatch = safeMatch(str, /\b(?:utr|rrn)?[:\s-]*(\d{12})\b/i);
  if (utrMatch && utrMatch[1]) {
    return utrMatch[1];
  }

  // Fallback: any standalone 12-digit sequence
  const standaloneDigits = safeMatch(str, /\b\d{12}\b/);
  return standaloneDigits && standaloneDigits[0] ? standaloneDigits[0] : undefined;
}

/**
 * Regex extract UPI VPA handle (e.g. rahul123@okicici, user@ybl, 9876543210@paytm).
 */
export function extractVpa(text: unknown): string | undefined {
  const str = safeTrim(text);
  if (!str) return undefined;

  const vpaMatch = safeMatch(str, /\b[a-zA-Z0-9._-]+@[a-zA-Z0-9]{2,15}\b/);
  return vpaMatch && vpaMatch[0] ? safeLower(vpaMatch[0]) : undefined;
}

/**
 * Regex extract 10-digit Indian Mobile Number fragment.
 */
export function extractPhoneFragment(text: unknown): string | undefined {
  const str = safeTrim(text);
  if (!str) return undefined;

  const phoneMatch = safeMatch(str, /\b(?:(?:\+?91)|0)?([6-9]\d{9})\b/);
  return phoneMatch && phoneMatch[1] ? phoneMatch[1] : undefined;
}
