'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { PartialPaymentEntry, ReconciledEntry } from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { ArrowRight, CheckCircle2, FileCheck, Layers } from 'lucide-react';

interface ImpactPreviewCardProps {
  entry: ReconciledEntry | PartialPaymentEntry;
}

export function ImpactPreviewCard({ entry }: ImpactPreviewCardProps) {
  const { invoice: inv } = entry;
  const isPartial = 'paidAmount' in entry;
  const newStatus = isPartial ? 'PARTIAL' : 'PAID';
  const newBalance = isPartial ? (entry as PartialPaymentEntry).remainingBalance : 0;

  return (
    <Card variant="glass" className="p-4 border-slate-800 bg-slate-950/70 flex flex-col gap-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          Interactive Impact Preview (&ldquo;What if I approve this?&rdquo;)
        </span>
        <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          REAL-TIME ERP SIMULATION
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 font-medium">Invoice Status</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 line-through">{inv.status}</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
            <span className="font-bold text-emerald-400 font-mono">{newStatus}</span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 font-medium">Outstanding Balance</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 line-through">{formatCurrencyINR(inv.amount)}</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
            <span className="font-bold text-emerald-400 font-mono">{formatCurrencyINR(newBalance)}</span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 font-medium">Audit Ledger</span>
          <span className="font-bold text-sky-400 font-mono flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
            RECONCILED
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 font-medium">GST / Accounting Sync</span>
          <span className="font-bold text-indigo-400 font-mono flex items-center gap-1">
            <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
            READY (Tally/Zoho)
          </span>
        </div>
      </div>
    </Card>
  );
}
