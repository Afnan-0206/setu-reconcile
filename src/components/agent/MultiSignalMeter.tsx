'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { ConfidenceBreakdown } from '@/lib/types/domain';
import { BarChart2 } from 'lucide-react';

interface MultiSignalMeterProps {
  breakdown: ConfidenceBreakdown;
  overallScore: number;
}

export function MultiSignalMeter({ breakdown, overallScore }: MultiSignalMeterProps) {
  const signals = [
    { label: 'Monetary Amount', score: breakdown.amountScore, weight: '30%' },
    { label: 'Name Similarity', score: breakdown.nameScore, weight: '40%' },
    { label: 'Date Proximity', score: breakdown.dateScore, weight: '15%' },
    { label: 'Explicit Reference / UTR', score: breakdown.utrScore, weight: '10%' },
    { label: 'Narration Keywords', score: breakdown.narrationScore, weight: '5%' },
  ];

  return (
    <Card variant="glass" className="p-4 border-slate-800 bg-slate-950/80 flex flex-col gap-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
          Itemized Multi-Signal Confidence Breakdown
        </span>
        <span className="text-xs font-mono font-bold text-emerald-400">
          Composite: {Math.round(overallScore * 100)}%
        </span>
      </div>

      <div className="flex flex-col gap-2 pt-1 text-xs font-mono">
        {signals.map((sig, idx) => {
          const pct = Math.round(sig.score * 100);
          const blocksCount = Math.round(pct / 10);
          const barVisual = '█'.repeat(blocksCount) + '░'.repeat(10 - blocksCount);

          return (
            <div key={idx} className="flex items-center justify-between gap-3">
              <span className="w-36 text-slate-300 font-sans font-medium text-xs truncate">
                {sig.label}
              </span>
              <span className="text-emerald-400 font-bold tracking-widest text-xs hidden sm:inline-block">
                [{barVisual}]
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500 font-sans">w: {sig.weight}</span>
                <span className="font-bold text-white text-xs w-10 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
