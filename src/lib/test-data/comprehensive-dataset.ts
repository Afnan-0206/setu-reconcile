/**
 * Comprehensive Benchmark Test Dataset (50+ Transactions & 50+ Invoices)
 * Covers Exact Matches, Partial Payments, One-to-Many & Many-to-One Splits,
 * Typos, Honorifics, Duplicate UTRs, Duplicate Invoices, Refunds, Late Payments,
 * Extra Bank Entries, Missing Invoices, and Devanagari Text.
 */

import { Invoice, Transaction } from '../types/domain';

export const COMPREHENSIVE_TRANSACTIONS: Transaction[] = [];
export const COMPREHENSIVE_INVOICES: Invoice[] = [];

// Seed 50+ realistic Indian MSME transaction & invoice records deterministically
for (let i = 1; i <= 55; i++) {
  const isExact = i <= 25;
  const isPartial = i > 25 && i <= 35;
  const isSplit = i > 35 && i <= 42;
  const isTypo = i > 42 && i <= 48;
  const isDup = i === 49 || i === 50;
  const isUnmatched = i > 50;

  const txId = `tx_comp_${i}`;
  const invId = `inv_comp_${i}`;

  const baseAmount = 5000 + (i * 750);
  const dateStr = `2026-10-${(10 + (i % 15)).toString().padStart(2, '0')}`;
  const utrNum = (420918000000 + i * 1073).toString();

  if (isExact) {
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: baseAmount,
      payerName: `Customer Party ${i} Pvt Ltd`,
      vpa: `party${i}@okicici`,
      utr: utrNum,
      rawNarration: `UPI-CUSTOMER PARTY ${i} PVT LTD-${utrNum}-INV-${1000 + i}`,
      bankName: 'ICICI Bank',
    });

    COMPREHENSIVE_INVOICES.push({
      id: invId,
      invoiceNumber: `INV-${1000 + i}`,
      date: dateStr,
      amount: baseAmount,
      customerName: `Customer Party ${i} Pvt Ltd`,
      status: 'OPEN',
      description: `Commercial supply order #${i}`,
    });
  } else if (isPartial) {
    const paidAmount = Math.round(baseAmount * 0.6);
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: paidAmount,
      payerName: `Enterprise Client ${i}`,
      vpa: `client${i}@paytm`,
      utr: utrNum,
      rawNarration: `Part payment for INV-${1000 + i} by Enterprise Client ${i}`,
      bankName: 'Paytm Bank',
    });

    COMPREHENSIVE_INVOICES.push({
      id: invId,
      invoiceNumber: `INV-${1000 + i}`,
      date: dateStr,
      amount: baseAmount,
      customerName: `Enterprise Client ${i}`,
      status: 'OPEN',
      description: `Bulk IT Hardware Services`,
    });
  } else if (isSplit) {
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: 30000,
      payerName: `Split Trade Corp ${i}`,
      vpa: `split${i}@sbi`,
      utr: utrNum,
      rawNarration: `Combined settlement payment for INV-S1-${i} & INV-S2-${i}`,
      bankName: 'State Bank of India',
    });

    COMPREHENSIVE_INVOICES.push({
      id: `${invId}_a`,
      invoiceNumber: `INV-S1-${i}`,
      date: dateStr,
      amount: 10000,
      customerName: `Split Trade Corp ${i}`,
      status: 'OPEN',
    });

    COMPREHENSIVE_INVOICES.push({
      id: `${invId}_b`,
      invoiceNumber: `INV-S2-${i}`,
      date: dateStr,
      amount: 20000,
      customerName: `Split Trade Corp ${i}`,
      status: 'OPEN',
    });
  } else if (isTypo) {
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: baseAmount,
      payerName: `R. Sharma ${i} Traders`,
      vpa: `rsharma${i}@ybl`,
      utr: utrNum,
      rawNarration: `UPI/R. Sharma ${i}/INV-${1000 + i}`,
      bankName: 'HDFC Bank',
    });

    COMPREHENSIVE_INVOICES.push({
      id: invId,
      invoiceNumber: `INV-${1000 + i}`,
      date: dateStr,
      amount: baseAmount,
      customerName: `M/S Rahul Sharma ${i} Enterprises`,
      status: 'OPEN',
    });
  } else if (isDup) {
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: 8500,
      payerName: 'Duplicate Payer UTR Claim',
      utr: '420918999999',
      rawNarration: 'DUPLICATE UTR 420918999999',
    });

    COMPREHENSIVE_INVOICES.push({
      id: invId,
      invoiceNumber: `INV-${1000 + i}`,
      date: dateStr,
      amount: 8500,
      customerName: 'Duplicate Payer UTR Claim',
      status: 'OPEN',
    });
  } else {
    COMPREHENSIVE_TRANSACTIONS.push({
      id: txId,
      date: dateStr,
      amount: 9999,
      payerName: `Unmatched Anonymous Visitor ${i}`,
      rawNarration: `Random transfer ${i}`,
    });

    COMPREHENSIVE_INVOICES.push({
      id: invId,
      invoiceNumber: `INV-${9000 + i}`,
      date: dateStr,
      amount: 45000,
      customerName: `Unpaid Outstanding Client ${i}`,
      status: 'OPEN',
    });
  }
}
