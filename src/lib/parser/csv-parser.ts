/**
 * CSV Transaction & Invoice Parsing Module
 * Auto-detects columns, strips noise, ignores blank rows, and collects non-fatal warnings.
 * Safe string normalization and defensive bounds checks across all columns.
 */

import { Invoice, ParseResult, ParseWarning, Transaction } from '../types/domain';
import { parseCurrency } from '../utils/currency';
import { parseToISODate } from '../utils/date';
import { logger } from '../logger';
import { safeLower, safeReplace, safeSplit, safeTrim, safeUpper } from '../utils/string';

/**
 * Splits a CSV line handling quoted commas safely.
 */
function splitCSVLine(line: string): string[] {
  const safeLine = safeTrim(line);
  if (!safeLine) return [];

  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < safeLine.length; i++) {
    const char = safeLine[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Parses raw CSV string containing bank/UPI transactions.
 */
export function parseTransactionCSV(csvContent: string): ParseResult<Transaction> {
  const warnings: ParseWarning[] = [];
  const transactions: Transaction[] = [];

  const safeContent = safeTrim(csvContent);
  if (!safeContent) {
    logger.warn('[PARSER] Empty CSV transaction content provided');
    return { data: [], warnings: [{ line: 0, rawContent: '', reason: 'CSV content is empty' }], totalParsed: 0 };
  }

  const lines = safeSplit(safeContent, /\r?\n/).map((l) => safeTrim(l)).filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { data: [], warnings: [], totalParsed: 0 };
  }

  // Detect header row index
  let headerIndex = -1;
  let headers: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i]).map((c) => safeLower(c));
    if (
      cols.some((c) => c.includes('date') || c.includes('amount') || c.includes('payer') || c.includes('utr') || c.includes('credit'))
    ) {
      headerIndex = i;
      headers = cols;
      break;
    }
  }

  if (headerIndex === -1) {
    headers = ['date', 'payername', 'amount', 'utr', 'vpa', 'rawdescription'];
    headerIndex = -1;
  }

  // Find column indices
  const dateIdx = headers.findIndex((h) => h.includes('date'));
  const amountIdx = headers.findIndex((h) => h.includes('amount') || h.includes('credit') || h.includes('deposit') || h.includes('val'));
  const payerIdx = headers.findIndex((h) => h.includes('payer') || h.includes('name') || h.includes('customer') || h.includes('party'));
  const utrIdx = headers.findIndex((h) => h.includes('utr') || h.includes('rrn') || h.includes('ref'));
  const vpaIdx = headers.findIndex((h) => h.includes('vpa') || h.includes('upi') || h.includes('handle'));
  const descIdx = headers.findIndex((h) => h.includes('desc') || h.includes('narration') || h.includes('particular') || h.includes('remark'));

  const startRow = headerIndex + 1;

  for (let i = startRow; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.startsWith('#')) continue;

    const cols = splitCSVLine(line);
    if (cols.length < 2) {
      logger.warn('[PARSER] Skipping row with insufficient columns', { details: { line: i + 1, content: line } });
      warnings.push({ line: i + 1, rawContent: line, reason: 'Row has insufficient columns' });
      continue;
    }

    const rawDate = dateIdx >= 0 && cols[dateIdx] !== undefined ? cols[dateIdx] : cols[0] || '';
    const rawAmount = amountIdx >= 0 && cols[amountIdx] !== undefined ? cols[amountIdx] : cols[1] || '';
    const rawPayer = payerIdx >= 0 && cols[payerIdx] !== undefined ? cols[payerIdx] : cols[2] || 'UPI Customer';
    const rawUtr = utrIdx >= 0 && cols[utrIdx] !== undefined ? cols[utrIdx] : undefined;
    const rawVpa = vpaIdx >= 0 && cols[vpaIdx] !== undefined ? cols[vpaIdx] : undefined;
    const rawDesc = descIdx >= 0 && cols[descIdx] !== undefined ? cols[descIdx] : line;

    const amount = parseCurrency(rawAmount);
    if (amount <= 0) {
      logger.warn('[PARSER] Non-positive or invalid transaction amount', { details: { line: i + 1, rawAmount } });
      warnings.push({ line: i + 1, rawContent: line, reason: 'Non-positive or invalid transaction amount' });
      continue;
    }

    transactions.push({
      id: `tx_csv_${i + 1}_${Date.now().toString(36)}`,
      date: parseToISODate(rawDate),
      amount,
      payerName: safeTrim(rawPayer) || 'UPI Payer',
      utr: rawUtr ? safeReplace(rawUtr, /[^a-zA-Z0-9]/g, '') : undefined,
      vpa: rawVpa ? safeTrim(rawVpa) : undefined,
      rawNarration: safeTrim(rawDesc) || line,
      sourceFormat: 'CSV',
    });
  }

  logger.info(`[PARSER] Successfully parsed ${transactions.length} transactions from CSV (${warnings.length} warnings)`);

  return {
    data: transactions,
    warnings,
    totalParsed: transactions.length,
  };
}

/**
 * Parses raw CSV string containing sales invoices.
 */
export function parseInvoiceCSV(csvContent: string): ParseResult<Invoice> {
  const warnings: ParseWarning[] = [];
  const invoices: Invoice[] = [];

  const safeContent = safeTrim(csvContent);
  if (!safeContent) {
    logger.warn('[PARSER] Empty invoice CSV content provided');
    return { data: [], warnings: [{ line: 0, rawContent: '', reason: 'Invoice CSV is empty' }], totalParsed: 0 };
  }

  const lines = safeSplit(safeContent, /\r?\n/).map((l) => safeTrim(l)).filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { data: [], warnings: [], totalParsed: 0 };
  }

  // Detect header row index
  let headerIndex = -1;
  let headers: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i]).map((c) => safeLower(c));
    if (cols.some((c) => c.includes('invoice') || c.includes('customer') || c.includes('amount') || c.includes('total') || c.includes('bill'))) {
      headerIndex = i;
      headers = cols;
      break;
    }
  }

  // Infer headerless CSV layout if header row not found
  let invNoIdx = -1;
  let dateIdx = -1;
  let customerIdx = -1;
  let amountIdx = -1;
  let statusIdx = -1;
  let startRow = 0;

  if (headerIndex === -1) {
    const sampleCols = splitCSVLine(lines[0]);
    // Smart auto-detection on sample row
    sampleCols.forEach((col, idx) => {
      const cleanVal = safeTrim(col);
      if (/^INV-?\d+/i.test(cleanVal) || (idx === 0 && !/^\d{4}/.test(cleanVal) && !parseCurrency(cleanVal))) {
        if (invNoIdx === -1) invNoIdx = idx;
      }
      if (/^\d{4}[-\/. ]\d{1,2}[-\/. ]\d{1,2}/.test(cleanVal) || /^\d{1,2}[-\/. ]\d{1,2}[-\/. ]\d{2,4}/.test(cleanVal)) {
        if (dateIdx === -1) dateIdx = idx;
      }
      if (parseCurrency(cleanVal) > 0 && idx !== dateIdx && idx !== invNoIdx) {
        if (amountIdx === -1) amountIdx = idx;
      }
    });

    if (invNoIdx === -1) invNoIdx = 0;
    if (dateIdx === -1) dateIdx = sampleCols.length > 1 && /^\d/.test(sampleCols[1]) ? 1 : 0;
    if (customerIdx === -1) customerIdx = sampleCols.findIndex((_, idx) => idx !== invNoIdx && idx !== dateIdx && idx !== amountIdx);
    if (customerIdx === -1) customerIdx = 2;
    if (amountIdx === -1) amountIdx = sampleCols.length - 1;

    startRow = 0;
  } else {
    invNoIdx = headers.findIndex((h) => h.includes('inv') || h.includes('number') || h.includes('bill'));
    dateIdx = headers.findIndex((h) => h.includes('date') || h.includes('issue'));
    customerIdx = headers.findIndex((h) => h.includes('customer') || h.includes('name') || h.includes('party') || h.includes('client'));
    amountIdx = headers.findIndex((h) => h.includes('amount') || h.includes('total') || h.includes('value'));
    statusIdx = headers.findIndex((h) => h.includes('status') || h.includes('state'));
    startRow = headerIndex + 1;
  }


  for (let i = startRow; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.startsWith('#')) continue;

    const cols = splitCSVLine(line);
    if (cols.length < 2) {
      logger.warn('[PARSER] Skipping invoice row with insufficient columns', { details: { line: i + 1, content: line } });
      warnings.push({ line: i + 1, rawContent: line, reason: 'Row has insufficient columns' });
      continue;
    }

    const rawInvNo = invNoIdx >= 0 && cols[invNoIdx] !== undefined ? cols[invNoIdx] : `INV-${i + 1}`;
    const rawDate = dateIdx >= 0 && cols[dateIdx] !== undefined ? cols[dateIdx] : cols[0] || '';
    const rawCustomer = customerIdx >= 0 && cols[customerIdx] !== undefined ? cols[customerIdx] : cols[1] || 'M/s Customer';
    const rawAmount = amountIdx >= 0 && cols[amountIdx] !== undefined ? cols[amountIdx] : cols[2] || '';
    const rawStatus = statusIdx >= 0 && cols[statusIdx] !== undefined ? safeUpper(cols[statusIdx]) : 'OPEN';

    const amount = parseCurrency(rawAmount);
    if (amount <= 0) {
      logger.warn('[PARSER] Non-positive invoice amount', { details: { line: i + 1, rawAmount } });
      warnings.push({ line: i + 1, rawContent: line, reason: 'Non-positive invoice amount' });
      continue;
    }

    invoices.push({
      id: `inv_csv_${i + 1}_${Date.now().toString(36)}`,
      invoiceNumber: safeTrim(rawInvNo) || `INV-${i + 1}`,
      date: parseToISODate(rawDate),
      customerName: safeTrim(rawCustomer) || 'M/s Customer',
      amount,
      status: rawStatus.includes('PAID') ? 'PAID' : rawStatus.includes('PARTIAL') ? 'PARTIAL' : 'OPEN',
      description: line,
    });
  }

  logger.info(`[PARSER] Successfully parsed ${invoices.length} invoices from CSV (${warnings.length} warnings)`);

  return {
    data: invoices,
    warnings,
    totalParsed: invoices.length,
  };
}
