/**
 * Clipboard & Unstructured Text Parser Module
 * Extracts transactions from copy-pasted SMS messages, WhatsApp payment updates, and raw bank paste snippets.
 * Safe string normalization and malformed line fallback handling.
 */

import { ParseResult, ParseWarning, Transaction } from '../types/domain';
import { parseCurrency } from '../utils/currency';
import { parseToISODate } from '../utils/date';
import { logger } from '../logger';
import { extractUtr, extractVpa, safeMatch, safeReplace, safeSplit, safeTrim } from '../utils/string';

/**
 * Parses unstructured text lines (copy-pasted from WhatsApp, SMS notifications, or Bank apps).
 *
 * Example SMS formats:
 * - "Rs. 8,500 credited to A/C XX1234 on 15-10-2026 by Rahul Sharma UPI/420918274092"
 * - "Received Rs 14200 via Paytm from Aman Gupta (amangupta@paytm) Ref: 420918291048"
 * - "Rs 8500 credited by Rahul Sharma UPI Ref:420918274092 Date:2026-10-15"
 */
export function parseClipboardText(text: string): ParseResult<Transaction> {
  const warnings: ParseWarning[] = [];
  const transactions: Transaction[] = [];

  const safeContent = safeTrim(text);
  if (!safeContent) {
    logger.warn('[PARSER] Empty clipboard text submitted');
    return { data: [], warnings: [{ line: 0, rawContent: '', reason: 'Clipboard text is empty' }], totalParsed: 0 };
  }

  const lines = safeSplit(safeContent, /\r?\n/).map((l) => safeTrim(l)).filter((l) => l.length > 0);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 1. Regex to extract currency amount (e.g. Rs 8500, Rs. 8,500.00, ₹8,500, 8500.00 INR)
    const amountMatch = safeMatch(line, /(?:rs\.?|₹|inr)?\s*([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|₹|inr)?/i);
    const amount = amountMatch && amountMatch[1] ? parseCurrency(amountMatch[1]) : 0;

    if (amount <= 0) {
      logger.warn('[PARSER] Skipping malformed SMS line without valid amount', { details: { line: i + 1, content: line } });
      warnings.push({ line: i + 1, rawContent: line, reason: 'Could not extract valid transaction amount from line' });
      continue;
    }

    // 2. Extract UTR and VPA if present
    const utr = extractUtr(line);
    const vpa = extractVpa(line);

    // 3. Extract candidate payer name using common SMS keywords ("by", "from", "paid by", "credited by", "received from")
    let payerName = 'UPI Customer';
    const nameMatch = safeMatch(
      line,
      /(?:from|by|received from|paid by|credited by|transfer from)\s+([a-zA-Z0-9\s\u0900-\u097F&.]{2,35})(?:\s+via|\s+vpa|\s+upi|\s+ref|\s+rrn|\s+date|\s+on|\s+a\/c|\s+\d|$)/i
    );

    if (nameMatch && nameMatch[1]) {
      payerName = safeTrim(nameMatch[1]);
    } else {
      // Fallback name extraction: strip numbers, dates, and keywords
      const stripped = safeReplace(
        safeReplace(line, /(?:\d{4}-\d{2}-\d{2}|\b\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4}\b|[\d,.]|\bdate:\b|\bref:\b|\butr:\b)/gi, ' '),
        /(?:credit|credited|received|paid|upi|ref|rrn|utr|bank|account|via|paytm|gpay|phonepe)/gi,
        ' '
      );
      const words = safeSplit(stripped, /\s+/).filter((w) => w.length > 2);
      if (words.length > 0) {
        payerName = words.slice(0, 3).join(' ');
      }
    }

    // 4. Extract date supporting YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, Date:2026-10-15
    const dateMatch = safeMatch(
      line,
      /(?:date[:\s]*)?(\b\d{4}[-\/. ]\d{1,2}[-\/. ]\d{1,2}\b|\b\d{1,2}[-\/. ]\d{1,2}[-\/. ]\d{2,4}\b)/i
    );
    const extractedDateStr = dateMatch && dateMatch[1] ? dateMatch[1] : undefined;
    const date = parseToISODate(extractedDateStr);

    transactions.push({
      id: `tx_clip_${i + 1}_${Date.now().toString(36)}`,
      date,
      amount,
      payerName: safeTrim(payerName) || 'UPI Customer',
      utr: utr || undefined,
      vpa: vpa || undefined,
      rawNarration: line,
      sourceFormat: 'CLIPBOARD',
    });
  }

  logger.info(`[PARSER] Parsed ${transactions.length} transactions from clipboard text (${warnings.length} warnings skipped)`);

  return {
    data: transactions,
    warnings,
    totalParsed: transactions.length,
  };
}

