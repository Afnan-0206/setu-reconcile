'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Container } from '../layout/Container';
import { SectionTitle } from '../ui/SectionTitle';
import { PipelineExecutionSummary, PipelineStageName } from '@/lib/contracts/api';
import {
  CheckCircle2,
  Cpu,
  FileSearch,
  Loader2,
  ShieldCheck,
  Sparkles,
  Table,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface LivePipelineAnimationProps {
  execution: PipelineExecutionSummary | null;
  completedStageCount: number;
}

const STAGE_METADATA = [
  { stage: 'Parser', role: 'Multi-Format Ingestion', icon: FileSearch, color: 'text-sky-400' },
  { stage: 'Normalizer', role: 'Data Sanitization', icon: Sparkles, color: 'text-emerald-400' },
  { stage: 'Verifier', role: 'Integrity Validation', icon: ShieldCheck, color: 'text-amber-400' },
  { stage: 'Matcher', role: 'Multi-Signal Scoring', icon: Cpu, color: 'text-indigo-400' },
  { stage: 'Reviewer', role: 'Risk & Confidence Assessment', icon: ShieldCheck, color: 'text-teal-400' },
  { stage: 'Explainability', role: 'Decision Tree Graph Generator', icon: Sparkles, color: 'text-emerald-300' },
  { stage: 'Ledger', role: 'Audit Ledger Compilation', icon: Table, color: 'text-sky-300' },
  { stage: 'Evaluator', role: 'Ground Truth Evaluation', icon: CheckCircle2, color: 'text-emerald-400' },
];

export function LivePipelineAnimation({
  execution,
  completedStageCount,
}: LivePipelineAnimationProps) {
  const stages = execution?.stages || STAGE_METADATA.map((s) => ({
    stage: s.stage as PipelineStageName,
    durationMs: 0,
    status: 'success' as const,
    details: 'Executing step...',
  }));

  return (
    <section id="processing" className="py-16 relative bg-slate-950/90 border-t border-b border-slate-900 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="LIVE PIPELINE TRACE"
          title="8-Stage Autonomous Pipeline Execution"
          subtitle="Watch Setu process raw input through specialized, deterministic and fuzzy AI agent steps."
        />

        <Card variant="gradient" className="max-w-4xl mx-auto p-6 sm:p-8 border-emerald-500/30">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Pipeline Execution Trace
                  {execution?.requestId && (
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono font-bold border border-emerald-500/30">
                      {execution.requestId}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400">
                  {execution ? `Total Latency: ${execution.totalDurationMs} ms` : 'Executing pipeline steps...'}
                </p>
              </div>
            </div>

            <Badge variant="emerald" className="self-start sm:self-center font-mono">
              {completedStageCount >= 7 ? 'Execution Finished' : `Stage ${completedStageCount + 1} of 8`}
            </Badge>
          </div>

          {/* STAGE-BY-STAGE ANIMATED GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
            {STAGE_METADATA.map((meta, idx) => {
              const IconComp = meta.icon;
              const isCompleted = idx < completedStageCount;
              const isCurrent = idx === completedStageCount;

              const traceItem = stages.find((s) => s.stage === meta.stage);
              const duration = traceItem?.durationMs || 0;
              const details = traceItem?.details || 'Executing step...';

              return (
                <div
                  key={meta.stage}
                  className={cn(
                    'p-4 rounded-xl border transition-all duration-300 flex items-start gap-3.5',
                    isCompleted
                      ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                      : isCurrent
                      ? 'bg-slate-900 border-amber-500/50 shadow-lg shadow-amber-500/10 animate-pulse'
                      : 'bg-slate-950/60 border-slate-800/60 opacity-40'
                  )}
                >
                  {/* Status Check / Spinner */}
                  <div className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    ) : isCurrent ? (
                      <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center text-xs font-mono">
                        {idx + 1}
                      </div>
                    )}
                  </div>

                  {/* Stage Details */}
                  <div className="flex flex-col gap-0.5 w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        <IconComp className={cn('w-4 h-4', meta.color)} />
                        {meta.stage}
                      </span>
                      {isCompleted && (
                        <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {duration} ms
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">{meta.role}</span>
                    {isCompleted && (
                      <span className="text-[11px] text-slate-300 mt-1 leading-snug">{details}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Container>
    </section>
  );
}
