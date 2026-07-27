/**
 * Normalizer Agent Module
 * Cleans entities, standardizes Indian amounts and dates, extracts VPAs, UTRs, and tokens.
 * Safe string normalization and stage logging across all parsed entities.
 */

import { Invoice, NormalizedInvoice, NormalizedTransaction, Transaction } from '../types/domain';
import { parseCurrency } from '../utils/currency';
import { parseToISODate } from '../utils/date';
import { logger } from '../logger';
import {
  cleanPayerName,
  extractNameTokens,
  extractPhoneFragment,
  extractUtr,
  extractVpa,
  safeLower,
  safeReplace,
  safeTrim,
  safeUpper,
  stripEmojisAndSpecialChars,
} from '../utils/string';

/**
 * Normalizes a raw Transaction object into a clean NormalizedTransaction entity.
 */
export function normalizeTransaction(tx: Transaction): NormalizedTransaction {
  const narration = safeTrim(tx.rawNarration);
  const payerName = safeTrim(tx.payerName) || narration;

  const cleanedName = cleanPayerName(payerName);
  const tokens = extractNameTokens(payerName);

  const vpa = (tx.vpa ? safeTrim(tx.vpa) : undefined) || extractVpa(narration);
  const utr = (tx.utr ? safeTrim(tx.utr) : undefined) || extractUtr(narration);
  const phone = extractPhoneFragment(narration);

  return {
    id: `norm_tx_${tx.id || Math.random().toString(36).substring(2, 8)}`,
    rawId: tx.id || '',
    isoDate: parseToISODate(tx.date),
    amount: parseCurrency(tx.amount),
    cleanPayerName: cleanedName || 'upi customer',
    nameTokens: tokens,
    extractedVpa: vpa,
    extractedUtr: utr,
    phoneFragment: phone,
    normalizedNarration: stripEmojisAndSpecialChars(safeLower(narration)),
    isCredit: true,
  };
}

/**
 * Normalizes a raw Invoice object into a clean NormalizedInvoice entity.
 */
export function normalizeInvoice(inv: Invoice): NormalizedInvoice {
  const description = safeTrim(inv.description);
  const customerName = safeTrim(inv.customerName);
  const rawInvNo = safeTrim(inv.invoiceNumber) || `INV-RAW-${Math.random().toString(36).substring(2, 6)}`;

  const cleanedCustomer = cleanPayerName(customerName);
  const tokens = extractNameTokens(customerName);

  const cleanInvNo = safeUpper(safeReplace(rawInvNo, /[^a-zA-Z0-9]/g, ''));
  const vpa = (inv.vpa ? safeTrim(inv.vpa) : undefined) || extractVpa(description);
  const phone = (inv.customerPhone ? safeTrim(inv.customerPhone) : undefined) || extractPhoneFragment(description);

  return {
    id: `norm_inv_${inv.id || Math.random().toString(36).substring(2, 8)}`,
    rawId: inv.id || '',
    invoiceNumber: rawInvNo,
    cleanInvoiceNumber: cleanInvNo,
    isoDate: parseToISODate(inv.date),
    dueDate: inv.dueDate ? parseToISODate(inv.dueDate) : undefined,
    amount: parseCurrency(inv.amount),
    cleanCustomerName: cleanedCustomer || 'm/s customer',
    nameTokens: tokens,
    extractedVpa: vpa,
    phoneFragment: phone,
    normalizedDescription: stripEmojisAndSpecialChars(safeLower(description)),
    status: inv.status || 'OPEN',
  };
}

/**
 * Normalizes an entire dataset of transactions and invoices.
 */
export function normalizeDataset(
  transactions: readonly Transaction[],
  invoices: readonly Invoice[]
): {
  normalizedTransactions: readonly NormalizedTransaction[];
  normalizedInvoices: readonly NormalizedInvoice[];
} {
  logger.info(`[NORMALIZER] Starting normalization of ${transactions.length} transactions and ${invoices.length} invoices`);

  const normalizedTransactions = transactions.map((tx) => {
    if (!tx || typeof tx !== 'object') {
      logger.warn('[NORMALIZER] Found null or non-object transaction record, substituting default');
      return normalizeTransaction({ id: 'fallback', date: new Date().toISOString(), amount: 0, payerName: 'UPI Customer', rawNarration: '' });
    }
    return normalizeTransaction(tx);
  });

  const normalizedInvoices = invoices.map((inv) => {
    if (!inv || typeof inv !== 'object') {
      logger.warn('[NORMALIZER] Found null or non-object invoice record, substituting default');
      return normalizeInvoice({ id: 'fallback', invoiceNumber: 'INV-000', date: new Date().toISOString(), customerName: 'Customer', amount: 0, status: 'OPEN' });
    }
    return normalizeInvoice(inv);
  });

  logger.info(`[NORMALIZER] Completed normalization of ${normalizedTransactions.length} transactions and ${normalizedInvoices.length} invoices`);

  return {
    normalizedTransactions,
    normalizedInvoices,
  };
}
