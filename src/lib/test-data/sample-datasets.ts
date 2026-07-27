/**
 * Realistic Indian MSME Test Datasets & Ground Truth Benchmark Pairs
 * Covers exact matches, partial payments, duplicates, misspelled names, ₹1 rounding offsets,
 * Devanagari/Hindi mixed text, emojis, and empty narrations.
 */

import { GroundTruthPair, Invoice, Transaction } from '../types/domain';

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  // 1. Exact Match with UTR & Amount Match
  {
    id: 'tx_101',
    date: '2026-10-15',
    amount: 8500.0,
    payerName: 'Rahul Sharma',
    vpa: 'rahul.sharma@okicici',
    utr: '420918274092',
    rawNarration: 'UPI-RAHUL SHARMA-420918274092-INV-104 😊',
    bankName: 'ICICI Bank',
  },
  // 2. Exact Match with UTR Tag in Paytm SMS
  {
    id: 'tx_102',
    date: '2026-10-18',
    amount: 14200.0,
    payerName: 'Aman Gupta',
    vpa: 'amangupta@paytm',
    utr: '420918291048',
    rawNarration: 'Received Rs 14200 via Paytm from Aman Gupta Ref: 420918291048',
    bankName: 'Paytm Payments Bank',
  },
  // 3. Partial Payment Candidate (₹12,000 paid towards ₹22,000 invoice)
  {
    id: 'tx_103',
    date: '2026-10-21',
    amount: 12000.0,
    payerName: 'Rajesh Verma',
    vpa: 'rverma@sbi',
    utr: '420918304911',
    rawNarration: 'UPI/420918304911/Rajesh Verma/Part 1 for INV-312',
    bankName: 'State Bank of India',
  },
  // 4. Rounding Offset Match (₹8,501.00 paid for ₹8,500.00 invoice)
  {
    id: 'tx_104',
    date: '2026-10-22',
    amount: 8501.0,
    payerName: 'Karan Malhotra',
    vpa: 'karan@okaxis',
    utr: '420918318492',
    rawNarration: 'UPI-KARAN MALHOTRA-420918318492-INV-405',
    bankName: 'Axis Bank',
  },
  // 5. Misspelled Nickname Match ("Billu" for "Brijesh Kumar")
  {
    id: 'tx_105',
    date: '2026-10-24',
    amount: 5400.0,
    payerName: 'Billu',
    vpa: 'billu123@ybl',
    utr: '420918330192',
    rawNarration: 'UPI/420918330192/Billu/Billu Hardware',
    bankName: 'HDFC Bank',
  },
  // 6. Devanagari / Hindi Mixed Text Name Match ("M/s Sharma Traders (शर्मा ट्रेडर्स)")
  {
    id: 'tx_106',
    date: '2026-10-25',
    amount: 19500.0,
    payerName: 'Sharma Traders (शर्मा ट्रेडर्स)',
    vpa: 'sharma_traders@okaxis',
    utr: '420918349102',
    rawNarration: 'UPI-SHARMA TRADERS (शर्मा ट्रेडर्स)-420918349102',
    bankName: 'Axis Bank',
  },
  // 7. Duplicate Payment (Same UTR 420918274092 as tx_101)
  {
    id: 'tx_107_dup',
    date: '2026-10-15',
    amount: 8500.0,
    payerName: 'Rahul Sharma',
    vpa: 'rahul.sharma@okicici',
    utr: '420918274092',
    rawNarration: 'DUPLICATE ENTRY: UPI-RAHUL SHARMA-420918274092',
    bankName: 'ICICI Bank',
  },
  // 8. Extra Unmatched Transaction
  {
    id: 'tx_108_unmatched',
    date: '2026-10-26',
    amount: 9990.0,
    payerName: 'Unknown Visitor',
    vpa: 'anon@upi',
    utr: '420918399999',
    rawNarration: 'UPI/420918399999/Anonymous Transfer',
    bankName: 'Kotak Bank',
  },
];

export const SAMPLE_INVOICES: Invoice[] = [
  // 1. Expected Invoice for tx_101
  {
    id: 'inv_104',
    invoiceNumber: 'INV-104',
    date: '2026-10-14',
    amount: 8500.0,
    customerName: 'M/s Sharma Traders',
    status: 'OPEN',
    description: 'Computer maintenance services',
  },
  // 2. Expected Invoice for tx_102
  {
    id: 'inv_209',
    invoiceNumber: 'INV-209',
    date: '2026-10-18',
    amount: 14200.0,
    customerName: 'Gupta Enterprises',
    status: 'OPEN',
    description: 'Office stationery and printing supplies',
  },
  // 3. Expected Invoice for tx_103 (Partial Payment)
  {
    id: 'inv_312',
    invoiceNumber: 'INV-312',
    date: '2026-10-20',
    amount: 22000.0,
    customerName: 'Verma Digital Press',
    status: 'OPEN',
    description: 'Bulk catalog printing',
  },
  // 4. Expected Invoice for tx_104 (Rounding offset)
  {
    id: 'inv_405',
    invoiceNumber: 'INV-405',
    date: '2026-10-21',
    amount: 8500.0,
    customerName: 'Karan Malhotra & Sons',
    status: 'OPEN',
    description: 'Hardware tools delivery',
  },
  // 5. Expected Invoice for tx_105
  {
    id: 'inv_508',
    invoiceNumber: 'INV-508',
    date: '2026-10-23',
    amount: 5400.0,
    customerName: 'Brijesh Kumar (Billu)',
    status: 'OPEN',
    description: 'Sanitary fittings',
  },
  // 6. Expected Invoice for tx_106
  {
    id: 'inv_610',
    invoiceNumber: 'INV-610',
    date: '2026-10-24',
    amount: 19500.0,
    customerName: 'Sharma Traders Pvt Ltd',
    status: 'OPEN',
    description: 'Textile wholesale batch',
  },
  // 7. Extra Unmatched Invoice
  {
    id: 'inv_799_unpaid',
    invoiceNumber: 'INV-799',
    date: '2026-10-25',
    amount: 35000.0,
    customerName: 'Patel Logistics',
    status: 'OPEN',
    description: 'Freight transport services',
  },
];

export const GROUND_TRUTH_BENCHMARK: GroundTruthPair[] = [
  { transactionId: 'tx_101', expectedInvoiceId: 'inv_104' },
  { transactionId: 'tx_102', expectedInvoiceId: 'inv_209' },
  { transactionId: 'tx_103', expectedInvoiceId: 'inv_312', isPartial: true },
  { transactionId: 'tx_104', expectedInvoiceId: 'inv_405' },
  { transactionId: 'tx_105', expectedInvoiceId: 'inv_508' },
  { transactionId: 'tx_106', expectedInvoiceId: 'inv_610' },
  { transactionId: 'tx_107_dup', expectedInvoiceId: undefined }, // Duplicate should be flagged/unmatched
  { transactionId: 'tx_108_unmatched', expectedInvoiceId: undefined }, // Unmatched
];
