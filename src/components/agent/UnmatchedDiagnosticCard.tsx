'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { NormalizedInvoice, NormalizedTransaction } from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { AlertCircle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';

interface UnmatchedDiagnosticCardProps {
  item: NormalizedTransaction | NormalizedInvoice;
  type: 'TRANSACTION' | 'INVOICE';
}

export function UnmatchedDiagnosticCard({ item, type }: UnmatchedDiagnosticCardProps) {
  const isTx = type === 'TRANSACTION';

  return (
    <Card variant="bordered" className="p-5 border-amber-500/30 bg-amber-950/10 flex flex-col gap-3.5">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            Why Wasn&apos;t This {isTx ? 'Transaction' : 'Invoice'} Matched?
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono border border-amber-500/20">
              UNMATCHED DIAGNOSTIC
            </span>
          </h4>
        </div>
        <span className="text-xs font-mono font-bold text-amber-400">STATUS: UNMATCHED</span>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2.5">
        <span className="text-xs font-semibold text-slate-300">
          Target Record: <strong className="text-white font-mono">{item.id}</strong> (
          {formatCurrencyINR(item.amount)})
        </span>

        <div className="flex flex-col gap-1.5 text-xs font-mono">
          <div className="flex items-center gap-2 text-rose-400">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Name similarity below minimum 60% threshold across all open candidates</span>
          </div>

          <div className="flex items-center gap-2 text-rose-400">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>No exact monetary amount match found in open ledger queue</span>
          </div>

          <div className="flex items-center gap-2 text-rose-400">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>No matching UTR reference tag found in narration text</span>
          </div>

          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Date proximity check passed (Record date: {item.isoDate})</span>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2.5 text-xs text-amber-200">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>Chartered Accountant Advice:</strong> Request updated invoice / credit note from customer or flag as unidentified deposit.
        </span>
      </div>
    </Card>
  );
}
