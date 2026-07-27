'use client';

import React from 'react';
import { Container } from '../layout/Container';
import { SectionTitle } from './SectionTitle';
import { Card } from './Card';
import { Badge } from './Badge';
import { PIPELINE_STAGES } from '@/lib/constants/pipeline';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileSearch,
  ShieldCheck,
  Sparkles,
  Table,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  FileSearch: <FileSearch className="w-6 h-6 text-sky-400" />,
  Sparkles: <Sparkles className="w-6 h-6 text-emerald-400" />,
  Cpu: <Cpu className="w-6 h-6 text-indigo-400" />,
  ShieldCheck: <ShieldCheck className="w-6 h-6 text-teal-400" />,
  Table: <Table className="w-6 h-6 text-emerald-300" />,
};

export function AgentPipelineSection() {
  return (
    <section id="pipeline" className="py-20 sm:py-28 relative bg-slate-950/60 border-t border-b border-slate-900 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="AGENTIC ARCHITECTURE"
          title="5-Stage Autonomous Agent Pipeline"
          subtitle="Setu decomposes complex payment reconciliation into specialized, deterministic and fuzzy AI agent steps."
        />

        {/* Pipeline Diagram Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {PIPELINE_STAGES.map((stage, idx) => (
            <div key={stage.id} className="flex flex-col relative group">
              <Card
                variant="glass"
                className="h-full p-5 flex flex-col justify-between border-slate-800/90 hover:border-emerald-500/50 transition-all duration-300 group-hover:-translate-y-1"
              >
                <div>
                  {/* Top Stage Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-emerald-400">
                      0{stage.stageNumber}
                    </span>
                    <Badge variant="emerald" className="text-[10px] px-2 py-0.5">
                      {stage.badgeText}
                    </Badge>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-center shrink-0">
                      {iconMap[stage.iconName]}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {stage.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {stage.role}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {stage.description}
                  </p>
                </div>

                {/* Key Outputs */}
                <div className="pt-4 border-t border-slate-800/80 flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Core Function
                  </span>
                  {stage.keyOutputs.map((out, outIdx) => (
                    <div key={outIdx} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{out}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Connecting Arrow for Desktop */}
              {idx < PIPELINE_STAGES.length - 1 && (
                <div className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-slate-900 border border-emerald-500/40 items-center justify-center text-emerald-400 shadow-md">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
