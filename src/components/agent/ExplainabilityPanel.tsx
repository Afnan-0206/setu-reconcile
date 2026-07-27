'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { PartialPaymentEntry, ReconciledEntry } from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import {
  FileText,
  Info,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AiAccountantReviewCard } from './AiAccountantReviewCard';
import { ImpactPreviewCard } from './ImpactPreviewCard';

interface ExplainabilityPanelProps {
  entry: ReconciledEntry | PartialPaymentEntry | null;
}

export function ExplainabilityPanel({ entry }: ExplainabilityPanelProps) {
  if (!entry) {
    return (
      <Card variant="glass" className="p-8 text-center text-slate-400 border-slate-800">
        <Info className="w-8 h-8 mx-auto mb-2 text-slate-500" />
        <p className="text-sm font-medium">Select a reconciled entry from the ledger table below to inspect its transparent AI decision tree reasoning and chartered accountant review recommendation.</p>
      </Card>
    );
  }

  const { result, transaction: tx, invoice: inv, confidenceScore } = entry;
  const isPartial = 'paidAmount' in entry;
  const graph = 'explainabilityGraph' in entry ? entry.explainabilityGraph : null;

  const scorePct = Math.round(confidenceScore * 100);

  // Map recommendation to explicit decision status
  let decisionStatus = 'NEEDS_REVIEW';
  let decisionBadgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';

  if (result.recommendation === 'AUTO_APPROVE') {
    decisionStatus = 'AUTO MATCH (AUTO_APPROVE)';
    decisionBadgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (result.recommendation === 'REJECT') {
    decisionStatus = 'REJECTED';
    decisionBadgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  }

  return (
    <Card variant="gradient" className="w-full border-emerald-500/30 p-6 sm:p-8 shadow-2xl shadow-emerald-950/30 flex flex-col gap-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Explainable AI Decision Drawer
              <span className="text-xs px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono border border-emerald-500/30 font-bold">
                {result.resultId}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Deterministic, step-by-step decision tree breakdown & signal weights.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase border ${decisionBadgeColor}`}>
            {decisionStatus}
          </span>
          <Badge tier={result.confidenceTier} variant="tier">
            {result.confidenceTier} TIER
          </Badge>
          <Badge
            variant={result.riskLevel === 'LOW' ? 'emerald' : result.riskLevel === 'MEDIUM' ? 'amber' : 'slate'}
          >
            {result.riskLevel} RISK
          </Badge>
        </div>
      </div>

      {/* 1. AI CHARTERED ACCOUNTANT ASSESSMENT CARD */}
      <AiAccountantReviewCard entry={entry} />

      {/* 2. TRANSACTION <-> SCORE <-> INVOICE COMPARISON */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Invoice Column */}
        <div className="md:col-span-4 bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              Invoice Entity
            </span>
            <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              {inv.invoiceNumber}
            </span>
          </div>

          <span className="text-2xl font-black text-white font-mono tracking-tight mt-1">
            {formatCurrencyINR(inv.amount)}
          </span>
          <span className="text-sm font-semibold text-slate-200">{inv.cleanCustomerName}</span>
          <span className="text-xs text-slate-400 font-mono">Issued: {inv.isoDate}</span>
        </div>

        {/* Confidence Meter Column */}
        <div className="md:col-span-4 flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Composite AI Confidence
          </span>

          <div className="text-4xl font-black text-emerald-400 font-mono">{scorePct}%</div>

          {/* Visual Confidence Meter Bar */}
          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                scorePct >= 90
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : scorePct >= 75
                  ? 'bg-teal-400'
                  : scorePct >= 60
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              )}
              style={{ width: `${scorePct}%` }}
            />
          </div>

          <span className="text-[10px] font-mono font-bold text-slate-300 tracking-wider">
            [{'█'.repeat(Math.round(scorePct / 10)) + '░'.repeat(10 - Math.round(scorePct / 10))}] {result.confidenceTier} CONFIDENCE
          </span>
        </div>

        {/* Transaction Column */}
        <div className="md:col-span-4 bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
              UPI Transaction
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {isPartial ? 'PARTIAL CREDIT' : 'FULL CREDIT'}
            </span>
          </div>

          <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight mt-1">
            {formatCurrencyINR(tx.amount)}
          </span>
          <span className="text-sm font-semibold text-slate-200">{tx.cleanPayerName}</span>
          <span className="text-xs text-slate-400 font-mono">
            UTR: {tx.extractedUtr || 'N/A'} ({tx.isoDate})
          </span>
        </div>
      </div>

      {/* 3. INTERACTIVE IMPACT PREVIEW ("What if I approve this?") */}
      <ImpactPreviewCard entry={entry} />

      {/* 4. MATCHED SIGNALS BREAKDOWN TABLE */}
      <div className="pt-4 border-t border-slate-800">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Weighted Candidate Signals & Contributions
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {result.signals.map((sig, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">{sig.signalName}</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {Math.round(sig.score * 100)}%
                </span>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Weight: {Math.round(sig.weight * 100)}%</span>
                <span className="text-emerald-300 font-bold">Contrib: +{Math.round(sig.weightedContribution * 100)}%</span>
              </div>

              <span className="text-[11px] text-slate-400 leading-snug">{sig.description}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. DECISION TREE NODE GRAPH TIMELINE (1 TO 7) */}
      {graph && (
        <div className="pt-4 border-t border-slate-800">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-400" />
            Decision Tree Step Timeline (7 Decision Nodes)
          </h4>

          <div className="flex flex-col gap-3">
            {graph.rootNodes.map((node) => (
              <div
                key={node.nodeId}
                className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-emerald-400">
                    0{node.stepNumber}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-white flex items-center gap-2">
                      {node.title}
                      <span className="text-[10px] font-mono text-slate-400 font-normal">
                        ({node.valueObserved})
                      </span>
                    </h5>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">{node.rationale}</p>
                  </div>
                </div>

                <span
                  className={cn(
                    'text-[10px] font-bold font-mono px-2.5 py-1 rounded-full uppercase border shrink-0',
                    node.result === 'PASS'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : node.result === 'PARTIAL'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : node.result === 'SKIPPED'
                      ? 'bg-slate-800 text-slate-400 border-slate-700'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  )}
                >
                  {node.result}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
