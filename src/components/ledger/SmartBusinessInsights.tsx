'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Ledger } from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { Clock, Copy, DollarSign, Lightbulb, TrendingUp } from 'lucide-react';

interface SmartBusinessInsightsProps {
  ledger: Ledger;
}

export function SmartBusinessInsights({ ledger }: SmartBusinessInsightsProps) {
  const { summary } = ledger;

  // Calculate live average payment settlement delay from matched entries
  let totalDelayDays = 0;
  let countWithDelay = 0;
  for (const m of ledger.matched) {
    totalDelayDays += m.result.candidate.breakdown.daysDifference;
    countWithDelay++;
  }
  const avgSettlementDelayDays =
    countWithDelay > 0 ? (totalDelayDays / countWithDelay).toFixed(1) : '0.0';

  const insights = [
    {
      icon: Copy,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      title: 'Duplicate UTR Credits Detected',
      value: `${summary.duplicateFlagsCount} Duplicate ${summary.duplicateFlagsCount === 1 ? 'Record' : 'Records'}`,
      description: 'Duplicate bank UTR reference numbers flagged for audit to prevent double credit allocation.',
    },
    {
      icon: DollarSign,
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/10 border-sky-500/20',
      title: 'Outstanding Open Invoices',
      value: formatCurrencyINR(summary.totalOpenBalance),
      description: `Uncollected revenue across ${summary.unmatchedInvoicesCount + summary.partialCount} active open customer balances.`,
    },
    {
      icon: TrendingUp,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      title: 'Automated Match Efficiency',
      value: `${summary.overallMatchRatePercentage.toFixed(1)}% Match Rate`,
      description: `${summary.matchedCount + summary.partialCount} of ${summary.totalTransactionsCount} transactions autonomously settled without manual intervention.`,
    },
    {
      icon: Clock,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
      title: 'Avg Payment Settlement Delay',
      value: `${avgSettlementDelayDays} Days`,
      description: 'Calculated average latency between invoice issuance and bank credit receipt across matched entries.',
    },
  ];

  return (
    <Card variant="gradient" className="p-6 border-teal-500/30 bg-slate-950/90 shadow-xl shadow-teal-950/20 flex flex-col gap-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Smart Autonomous Business Insights
              <span className="text-[10px] px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 font-mono font-bold border border-teal-500/20">
                EXECUTIVE ASSISTANT
              </span>
            </h3>
            <p className="text-xs text-slate-400">High-value audit alerts and working capital recommendations</p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold text-teal-400 hidden sm:inline-block">
          AI INSIGHT ENGINE v2.4
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 pt-1">
        {insights.map((item, idx) => {
          const IconComp = item.icon;
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border ${item.bgColor} bg-slate-950/60 flex flex-col justify-between gap-2 hover:border-slate-700 transition-all`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">{item.title}</span>
                <IconComp className={`w-4 h-4 ${item.color}`} />
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-lg font-black text-white font-mono">{item.value}</span>
                <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
