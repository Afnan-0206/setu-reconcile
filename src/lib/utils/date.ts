/**
 * Date Parsing & Proximity Utilities
 * Supports Indian bank date formats (DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, DD/MM/YY).
 */

/**
 * Standardizes heterogeneous date strings into standard ISO format (YYYY-MM-DD).
 */
export function parseToISODate(dateStr: string | undefined | null): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];

  const str = String(dateStr).trim();

  // Pattern 1: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.split('T')[0];
  }

  // Pattern 2: DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const dmyMatch = str.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Pattern 3: DD/MM/YY or DD-MM-YY
  const dmyShortMatch = str.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{2})/);
  if (dmyShortMatch) {
    const day = dmyShortMatch[1].padStart(2, '0');
    const month = dmyShortMatch[2].padStart(2, '0');
    const year = `20${dmyShortMatch[3]}`;
    return `${year}-${month}-${day}`;
  }

  // Native Date parsing fallback
  const timestamp = Date.parse(str);
  if (!isNaN(timestamp)) {
    return new Date(timestamp).toISOString().split('T')[0];
  }

  return new Date().toISOString().split('T')[0];
}

/**
 * Calculates absolute day difference between two ISO dates (YYYY-MM-DD).
 */
export function daysDifference(date1ISO: string, date2ISO: string): number {
  const d1 = new Date(parseToISODate(date1ISO)).getTime();
  const d2 = new Date(parseToISODate(date2ISO)).getTime();

  const diffTime = Math.abs(d2 - d1);
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Checks if a given ISO date is in the future relative to a reference date.
 */
export function isFutureDate(
  dateISO: string,
  referenceDateISO = new Date().toISOString().split('T')[0]
): boolean {
  const d1 = new Date(parseToISODate(dateISO)).getTime();
  const dRef = new Date(parseToISODate(referenceDateISO)).getTime();
  return d1 > dRef;
}
