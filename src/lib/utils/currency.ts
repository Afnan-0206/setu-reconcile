/**
 * Indian Rupee (INR) Currency Parsing & Formatting Utilities
 */

/**
 * Parses raw currency inputs like "₹8,500.00", "Rs. 1,00,000", "10000.50 INR", or raw numbers.
 * Strips currency symbols, handles Indian comma placement (1,00,000), and returns a clean float.
 */
export function parseCurrency(input: string | number | undefined | null): number {
  if (input === undefined || input === null) return 0;
  if (typeof input === 'number') return isNaN(input) ? 0 : Math.round(input * 100) / 100;

  const str = String(input).trim();
  if (!str) return 0;

  // Remove currency symbols, characters, and spaces except numbers, minus, and decimal point
  const sanitized = str.replace(/[₹RsINR,\s]/gi, '').trim();
  const parsed = parseFloat(sanitized);

  if (isNaN(parsed)) return 0;
  return Math.round(parsed * 100) / 100;
}

/**
 * Formats a numeric amount in INR into standard Indian currency format (e.g. ₹1,00,000.00).
 */
export function formatCurrencyINR(amount: number): string {
  const cleanAmount = parseCurrency(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(cleanAmount);
}

/**
 * Checks if two amounts match within a rounding offset tolerance (e.g. ±₹1.00).
 */
export function isAmountWithinTolerance(
  amount1: number,
  amount2: number,
  tolerance = 1.0
): boolean {
  return Math.abs(amount1 - amount2) <= tolerance;
}
