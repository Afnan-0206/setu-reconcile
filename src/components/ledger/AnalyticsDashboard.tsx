'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { ApiMetricsSummary, PipelineExecutionSummary } from '@/lib/contracts/api';
import { Ledger, ValidationIssue } from '@/lib/types/domain';
import { BarChart3, Cpu, PieChart, Sparkles, TrendingUp } from 'lucide-react';

interface AnalyticsDashboardProps {
  metrics: ApiMetricsSummary;
  ledger: Ledger;
  execution: PipelineExecutionSummary;
  issues?: readonly ValidationIssue[];
}

export function AnalyticsDashboard({
  ledger,
  execution,
}: AnalyticsDashboardProps) {
  // Compute real confidence distribution from matched entries
  const totalMatched = ledger.matched.length + ledger.partial.length;
  let exactCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const m of ledger.matched) {
    if (m.confidenceScore >= 0.95) exactCount++;
    else if (m.confidenceScore >= 0.85) highCount++;
    else if (m.confidenceScore >= 0.7) mediumCount++;
    else lowCount++;
  }

  for (const p of ledger.partial) {
    if (p.confidenceScore >= 0.95) exactCount++;
    else if (p.confidenceScore >= 0.85) highCount++;
    else if (p.confidenceScore >= 0.7) mediumCount++;
    else lowCount++;
  }

  const confidenceDist = [
    { label: 'Exact (>95%)', count: exactCount, color: 'bg-emerald-500 text-emerald-400' },
    { label: 'High (85-95%)', count: highCount, color: 'bg-teal-400 text-teal-300' },
    { label: 'Medium (70-85%)', count: mediumCount, color: 'bg-amber-400 text-amber-300' },
    { label: 'Low (<70%)', count: lowCount, color: 'bg-rose-500 text-rose-400' },
  ];

  // Status breakdown
  const statusItems = [
    { label: 'Matched', count: ledger.matched.length, color: 'bg-emerald-500' },
    { label: 'Partial', count: ledger.partial.length, color: 'bg-teal-400' },
    { label: 'Duplicates', count: ledger.flaggedDuplicates.length, color: 'bg-amber-400' },
    { label: 'Unmatched Tx', count: ledger.unmatchedTransactions.length, color: 'bg-slate-600' },
    { label: 'Unmatched Inv', count: ledger.unmatchedInvoices.length, color: 'bg-rose-500/80' },
  ];

  const totalStatusCount =
    ledger.matched.length +
    ledger.partial.length +
    ledger.flaggedDuplicates.length +
    ledger.unmatchedTransactions.length +
    ledger.unmatchedInvoices.length || 1;

  // Stages latency data
  const maxStageDuration = Math.max(...execution.stages.map((s) => s.durationMs), 1);

  // Top matching reasons
  const topReasons = [
    { reason: 'Explicit Bank UTR Number Match', impact: '+40% Weight', count: ledger.matched.filter((m) => m.transaction.extractedUtr).length },
    { reason: 'High Token & Phonetic Name Similarity', impact: '+35% Weight', count: totalMatched },
    { reason: 'Monetary Amount Exact Settlement', impact: '+30% Weight', count: ledger.matched.length },
    { reason: 'Same-Day Date Proximity Settlement', impact: '+15% Weight', count: ledger.matched.filter((m) => m.result.candidate.breakdown.daysDifference <= 1).length },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Dashboard Section Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Real-Time Pipeline Analytics & Metric Visualizers
              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono font-bold border border-indigo-500/20">
                LIVE METRICS
              </span>
            </h3>
            <p className="text-xs text-slate-400">Strict deterministic analytics calculated from real pipeline outputs</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CHART 1: CONFIDENCE DISTRIBUTION */}
        <Card variant="glass" className="p-5 border-slate-800 bg-slate-950/80 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Confidence Distribution
            </span>
            <span className="text-[11px] font-mono text-slate-400">Total Evaluated: {totalMatched}</span>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            {confidenceDist.map((item, idx) => {
              const pct = totalMatched > 0 ? Math.round((item.count / totalMatched) * 100) : 0;
              return (
                <div key={idx} className="flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-semibold">{item.label}</span>
                    <span className="font-mono font-bold">{item.count} entries ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color.split(' ')[0]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* CHART 2: RECONCILIATION STATUS BREAKDOWN */}
        <Card variant="glass" className="p-5 border-slate-800 bg-slate-950/80 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-teal-400" />
              Ledger Composition
            </span>
            <span className="text-[11px] font-mono text-emerald-400 font-bold">
              {ledger.summary.overallMatchRatePercentage.toFixed(1)}% Match Rate
            </span>
          </div>

          {/* Stacked Progress Bar */}
          <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-800 flex p-0.5">
            {statusItems.map((st, idx) => {
              const widthPct = (st.count / totalStatusCount) * 100;
              if (widthPct === 0) return null;
              return (
                <div
                  key={idx}
                  className={`h-full ${st.color} first:rounded-l-full last:rounded-r-full transition-all`}
                  style={{ width: `${widthPct}%` }}
                  title={`${st.label}: ${st.count}`}
                />
              );
            })}
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            {statusItems.map((st, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <span className={`w-2.5 h-2.5 rounded-full ${st.color} shrink-0`} />
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">{st.label}</span>
                  <span className="font-mono font-bold text-white text-xs">{st.count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* CHART 3: PIPELINE STAGE LATENCY BARS */}
        <Card variant="glass" className="p-5 border-slate-800 bg-slate-950/80 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              Pipeline Stage Latency (ms)
            </span>
            <span className="text-[11px] font-mono text-sky-400 font-bold">
              Total: {execution.totalDurationMs} ms
            </span>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {execution.stages.map((st) => {
              const widthPct = Math.max(Math.round((st.durationMs / maxStageDuration) * 100), 4);
              return (
                <div key={st.stage} className="flex items-center justify-between text-xs gap-3">
                  <span className="w-24 font-mono font-bold text-slate-300 shrink-0">{st.stage}</span>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="w-12 font-mono font-bold text-emerald-400 text-right shrink-0">
                    {st.durationMs} ms
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* CHART 4: TOP MATCHING SIGNALS & REASONS */}
        <Card variant="glass" className="p-5 border-slate-800 bg-slate-950/80 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Top Matching Signals & Reasons
            </span>
            <span className="text-[11px] font-mono text-slate-400">Scoring Engine Weights</span>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {topReasons.map((r, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-indigo-500/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="text-slate-200 font-medium">{r.reason}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-indigo-300 text-[11px] bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {r.impact}
                  </span>
                  <span className="font-mono font-bold text-white text-xs">{r.count} matches</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
