'use client';

import React from 'react';
import { Container } from '../layout/Container';
import { SectionTitle } from './SectionTitle';
import { Card } from './Card';
import { WORKFLOW_STEPS } from '@/lib/constants/workflow';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  GitMerge,
  SearchCode,
  UploadCloud,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  UploadCloud: <UploadCloud className="w-6 h-6 text-sky-400" />,
  SearchCode: <SearchCode className="w-6 h-6 text-emerald-400" />,
  GitMerge: <GitMerge className="w-6 h-6 text-indigo-400" />,
  CheckCircle2: <CheckCircle2 className="w-6 h-6 text-teal-400" />,
};

export function WorkflowSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 relative bg-slate-950 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="4-STEP WORKFLOW"
          title="From Raw Files to Audit-Ready Ledger"
          subtitle="Simple, seamless experience with no complex setups or manual data entry required."
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div key={step.stepNumber} className="flex flex-col relative group">
              <Card
                variant="glass"
                className="p-6 h-full flex flex-col justify-between border-slate-800/90 group-hover:border-emerald-500/50 transition-all duration-300"
              >
                <div>
                  {/* Step Badge & Icon */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-mono text-xs font-bold text-emerald-400">
                      {step.stepNumber}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                      {iconMap[step.iconName]}
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="text-lg font-bold text-white tracking-tight mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-400 mb-3">
                    {step.subtitle}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {step.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
                  {step.actionText}
                </div>
              </Card>

              {/* Connecting Arrows */}
              {idx < WORKFLOW_STEPS.length - 1 && (
                <>
                  <div className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 items-center justify-center text-slate-400">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                  <div className="flex md:hidden justify-center my-2 text-slate-600">
                    <ArrowDown className="w-5 h-5" />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
