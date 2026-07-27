/**
 * Verifier Agent Module
 * Validates entity integrity, flags duplicate UTRs, missing fields, future dates, and negative amounts.
 * Stage logging and defensive checks.
 */

import {
  NormalizedInvoice,
  NormalizedTransaction,
  PipelineContext,
  ValidationIssue,
  ValidationResult,
} from '../types/domain';
import { isFutureDate } from '../utils/date';
import { logger } from '../logger';

/**
 * Runs structural and financial data validation checks across transactions and invoices.
 */
export function verifyDataset(
  transactions: readonly NormalizedTransaction[],
  invoices: readonly NormalizedInvoice[],
  context?: Partial<PipelineContext>
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const refDate = context?.referenceDate || new Date().toISOString().split('T')[0];

  logger.info(`[VERIFIER] Executing data verification across ${transactions.length} transactions and ${invoices.length} invoices`);

  const seenTxIds = new Set<string>();
  const seenUtrs = new Map<string, string>(); // UTR -> txId
  const seenInvIds = new Set<string>();
  const seenInvNumbers = new Set<string>();

  // 1. Validate Transactions
  for (const tx of transactions) {
    if (!tx) continue;

    // Duplicate ID check
    if (seenTxIds.has(tx.id)) {
      issues.push({
        id: `val_dup_tx_${tx.id}`,
        severity: 'ERROR',
        code: 'DUPLICATE_TRANSACTION_ID',
        entityType: 'TRANSACTION',
        entityId: tx.id,
        message: `Duplicate Transaction ID detected: ${tx.id}`,
      });
    }
    seenTxIds.add(tx.id);

    // Duplicate UTR check
    if (tx.extractedUtr) {
      if (seenUtrs.has(tx.extractedUtr)) {
        issues.push({
          id: `val_dup_utr_${tx.extractedUtr}`,
          severity: 'WARNING',
          code: 'DUPLICATE_UTR_DETECTED',
          entityType: 'TRANSACTION',
          entityId: tx.id,
          message: `Duplicate Bank UTR ${tx.extractedUtr} shared with transaction ${seenUtrs.get(tx.extractedUtr)}`,
          details: { utr: tx.extractedUtr, conflictingTxId: seenUtrs.get(tx.extractedUtr) },
        });
      } else {
        seenUtrs.set(tx.extractedUtr, tx.id);
      }
    }

    // Negative or zero amount check
    if ((tx.amount || 0) <= 0) {
      issues.push({
        id: `val_amount_tx_${tx.id}`,
        severity: 'ERROR',
        code: 'INVALID_TRANSACTION_AMOUNT',
        entityType: 'TRANSACTION',
        entityId: tx.id,
        message: `Transaction ${tx.id} has non-positive amount: ₹${tx.amount}`,
      });
    }

    // Future date check
    if (tx.isoDate && isFutureDate(tx.isoDate, refDate)) {
      issues.push({
        id: `val_future_tx_${tx.id}`,
        severity: 'WARNING',
        code: 'FUTURE_TRANSACTION_DATE',
        entityType: 'TRANSACTION',
        entityId: tx.id,
        message: `Transaction ${tx.id} date (${tx.isoDate}) is in the future relative to reference date (${refDate})`,
      });
    }
  }

  // 2. Validate Invoices
  for (const inv of invoices) {
    if (!inv) continue;

    // Duplicate Invoice ID check
    if (seenInvIds.has(inv.id)) {
      issues.push({
        id: `val_dup_inv_${inv.id}`,
        severity: 'ERROR',
        code: 'DUPLICATE_INVOICE_ID',
        entityType: 'INVOICE',
        entityId: inv.id,
        message: `Duplicate Invoice ID detected: ${inv.id}`,
      });
    }
    seenInvIds.add(inv.id);

    // Duplicate Invoice Number check
    if (inv.cleanInvoiceNumber && seenInvNumbers.has(inv.cleanInvoiceNumber)) {
      issues.push({
        id: `val_dup_inv_no_${inv.cleanInvoiceNumber}`,
        severity: 'WARNING',
        code: 'DUPLICATE_INVOICE_NUMBER',
        entityType: 'INVOICE',
        entityId: inv.id,
        message: `Duplicate Invoice Number detected: ${inv.invoiceNumber}`,
      });
    }
    if (inv.cleanInvoiceNumber) {
      seenInvNumbers.add(inv.cleanInvoiceNumber);
    }

    // Negative or zero invoice amount check
    if ((inv.amount || 0) <= 0) {
      issues.push({
        id: `val_amount_inv_${inv.id}`,
        severity: 'ERROR',
        code: 'INVALID_INVOICE_AMOUNT',
        entityType: 'INVOICE',
        entityId: inv.id,
        message: `Invoice ${inv.invoiceNumber} has non-positive amount: ₹${inv.amount}`,
      });
    }

    // Future date check
    if (inv.isoDate && isFutureDate(inv.isoDate, refDate)) {
      issues.push({
        id: `val_future_inv_${inv.id}`,
        severity: 'WARNING',
        code: 'FUTURE_INVOICE_DATE',
        entityType: 'INVOICE',
        entityId: inv.id,
        message: `Invoice ${inv.invoiceNumber} issue date (${inv.isoDate}) is in the future relative to reference date (${refDate})`,
      });
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'ERROR').length;
  const warningCount = issues.filter((i) => i.severity === 'WARNING').length;

  logger.info(`[VERIFIER] Completed verification with ${errorCount} errors and ${warningCount} warnings`);

  return {
    isValid: errorCount === 0,
    issues,
    errorCount,
    warningCount,
  };
}
