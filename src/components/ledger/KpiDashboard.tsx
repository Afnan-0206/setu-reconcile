'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { ApiMetricsSummary } from '@/lib/contracts/api';
import {
  Clock,
  Copy,
  DollarSign,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { LedgerSummary } from '@/lib/types/domain';

interface KpiDashboardProps {
  metrics: ApiMetricsSummary;
  summary: LedgerSummary;
}

export function KpiDashboard({ metrics, summary }: KpiDashboardProps) {
  // Live calculation of manual working hours saved based on ingested entries
  const hoursSaved = (
    Math.round(
      ((summary.totalTransactionsCount * 12 + summary.totalInvoicesCount * 15) / 60) * 10
    ) / 10
  ).toFixed(1);

  const kpiCards = [
    {
      title: 'Total Reconciled Value',
      value: formatCurrencyINR(summary.totalReconciledValue),
      subtext: 'Settled bank credits',
      icon: DollarSign,
      color: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
    },
    {
      title: 'Working Hours Saved',
      value: `${hoursSaved} Hours`,
      subtext: 'Replaced manual audit',
      icon: Clock,
      color: 'text-teal-300',
      borderColor: 'border-teal-500/20',
    },
    {
      title: 'Automated Accuracy',
      value: `${summary.overallMatchRatePercentage.toFixed(1)}%`,
      subtext: `${summary.matchedCount} exact matches`,
      icon: ShieldCheck,
      color: 'text-emerald-300',
      borderColor: 'border-emerald-500/20',
    },
    {
      title: 'Open Revenue Tracked',
      value: formatCurrencyINR(summary.totalOpenBalance),
      subtext: 'Active open invoices',
      icon: TrendingUp,
      color: 'text-sky-400',
      borderColor: 'border-sky-500/20',
    },
    {
      title: 'Transactions Ingested',
      value: summary.totalTransactionsCount.toString(),
      subtext: formatCurrencyINR(summary.totalTransactionValue),
      icon: FileSpreadsheet,
      color: 'text-sky-400',
      borderColor: 'border-sky-500/20',
    },
    {
      title: 'Invoices Ingested',
      value: summary.totalInvoicesCount.toString(),
      subtext: formatCurrencyINR(summary.totalInvoiceValue),
      icon: FileText,
      color: 'text-indigo-400',
      borderColor: 'border-indigo-500/20',
    },
    {
      title: 'Duplicates Flagged',
      value: summary.duplicateFlagsCount.toString(),
      subtext: 'Flagged for audit',
      icon: Copy,
      color: 'text-amber-400',
      borderColor: 'border-amber-500/20',
    },
    {
      title: 'Execution Speed',
      value: `${metrics.processingTimeMs} ms`,
      subtext: 'Sub-60s target',
      icon: Timer,
      color: 'text-sky-300',
      borderColor: 'border-sky-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      {kpiCards.map((card, idx) => {
        const IconComp = card.icon;
        return (
          <Card
            key={idx}
            variant="glass"
            className={`p-4 border ${card.borderColor} flex flex-col justify-between hover:border-emerald-500/40 transition-all`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 tracking-tight">
                {card.title}
              </span>
              <IconComp className={`w-4 h-4 ${card.color}`} />
            </div>

            <div className="flex flex-col mt-1">
              <span className="text-2xl font-black text-white font-mono tracking-tight">
                {card.value}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 truncate">
                {card.subtext}
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
