'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { PartialPaymentEntry, ReconciledEntry } from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { ShieldCheck, UserCheck } from 'lucide-react';

interface AiAccountantReviewCardProps {
  entry: ReconciledEntry | PartialPaymentEntry;
}

export function AiAccountantReviewCard({ entry }: AiAccountantReviewCardProps) {
  const { result, transaction: tx, invoice: inv, confidenceScore } = entry;
  const isPartial = 'paidAmount' in entry;
  const diff = tx.amount - inv.amount;
  const absDiff = Math.abs(diff);

  // Generate accountant narrative dynamically based on signals & breakdown
  let accountantNote = '';
  let rationaleBullets: string[] = [];
  let actionAdvice = '';

  if (result.recommendation === 'AUTO_APPROVE') {
    accountantNote = 'Exact deterministic match verified across UTR reference, entity name, and monetary amount.';
    rationaleBullets = [
      `Explicit UTR reference matched: ${tx.extractedUtr || inv.invoiceNumber}`,
      `Exact monetary settlement of ${formatCurrencyINR(tx.amount)}`,
      `Payer "${tx.cleanPayerName}" matches Customer "${inv.cleanCustomerName}" with high confidence (${Math.round(entry.result.candidate.breakdown.nameScore * 100)}%)`,
    ];
    actionAdvice = 'Approve entry automatically for ERP sync.';
  } else if (isPartial) {
    const paid = (entry as PartialPaymentEntry).paidAmount;
    const rem = (entry as PartialPaymentEntry).remainingBalance;
    accountantNote = `Partial payment identified: Customer deposited ${formatCurrencyINR(paid)} against total invoice ${formatCurrencyINR(inv.amount)}.`;
    rationaleBullets = [
      `Settled ${Math.round((paid / inv.amount) * 100)}% of total invoice value`,
      `Remaining balance outstanding: ${formatCurrencyINR(rem)}`,
      `Transaction date (${tx.isoDate}) is within proximity window of invoice issue date`,
    ];
    actionAdvice = `Post ${formatCurrencyINR(paid)} as partial credit and update open balance to ${formatCurrencyINR(rem)}.`;
  } else if (absDiff > 0 && absDiff <= 100) {
    accountantNote = `Monetary offset of ${formatCurrencyINR(absDiff)} detected between payment and invoice.`;
    rationaleBullets = [
      `Invoice amount: ${formatCurrencyINR(inv.amount)} vs Deposited: ${formatCurrencyINR(tx.amount)}`,
      `Name similarity: ${Math.round(entry.result.candidate.breakdown.nameScore * 100)}% match`,
      diff < 0 ? 'Possible cash discount or bank transfer fee deduction' : 'Minor excess payment or tax rounding adjustment',
    ];
    actionAdvice = diff < 0 ? `Approve as ${formatCurrencyINR(absDiff)} cash discount / fee adjustment.` : `Approve and ledger ${formatCurrencyINR(absDiff)} credit note.`;
  } else {
    accountantNote = 'Fuzzy match candidate requiring chartered accountant review.';
    rationaleBullets = [
      `Name similarity: ${Math.round(entry.result.candidate.breakdown.nameScore * 100)}%`,
      `Date proximity: ${entry.result.candidate.breakdown.daysDifference} day(s) difference`,
      entry.result.candidate.isDuplicateCandidate ? '⚠️ Warning: Shared UTR detected on another transaction' : 'No explicit UTR string in bank narration',
    ];
    actionAdvice = 'Recommend manual review before ledger post.';
  }

  return (
    <Card
      variant="glass"
      className="p-5 border-emerald-500/30 bg-slate-950/90 shadow-xl shadow-emerald-950/20 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              AI Chartered Accountant Assessment
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
                ACTIVE REVIEW
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">Contextual recommendation derived from pipeline signals</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-emerald-400 block">
            {Math.round(confidenceScore * 100)}% Confidence
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">{result.confidenceTier} TIER</span>
        </div>
      </div>

      {/* Narrative Box */}
      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-2">
        <p className="text-xs text-slate-200 font-medium leading-relaxed">
          &ldquo;{accountantNote}&rdquo;
        </p>

        <ul className="flex flex-col gap-1.5 pt-1 text-[11px] text-slate-300">
          {rationaleBullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold shrink-0">•</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendation Action Footer */}
      <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold text-emerald-200">
            Accountant Advice: <strong className="text-white">{actionAdvice}</strong>
          </span>
        </div>
      </div>
    </Card>
  );
}
