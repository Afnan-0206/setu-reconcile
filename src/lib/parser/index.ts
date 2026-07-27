/**
 * Unified Parser Module Entry Point
 * Safe string routing for CSV, clipboard, and unstructured text feeds.
 */

import { Invoice, ParseResult, Transaction } from '../types/domain';
import { parseInvoiceCSV, parseTransactionCSV } from './csv-parser';
import { parseClipboardText } from './clipboard-parser';
import { safeIncludes, safeTrim } from '../utils/string';

export * from './csv-parser';
export * from './clipboard-parser';

/**
 * Unified transaction parser routing based on content signature.
 */
export function parseTransactions(content: string): ParseResult<Transaction> {
  const safeContent = safeTrim(content);
  if (!safeContent) {
    return { data: [], warnings: [], totalParsed: 0 };
  }

  // If content contains comma or tab delimited structure with headers, use CSV parser
  if (safeContent.includes(',') && (safeIncludes(safeContent, 'amount') || safeIncludes(safeContent, 'date'))) {
    return parseTransactionCSV(safeContent);
  }

  // Fallback to Clipboard / Unstructured text parser
  return parseClipboardText(safeContent);
}

/**
 * Unified invoice parser.
 */
export function parseInvoices(content: string): ParseResult<Invoice> {
  const safeContent = safeTrim(content);
  return parseInvoiceCSV(safeContent);
}
