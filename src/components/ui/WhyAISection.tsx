'use client';

import React from 'react';
import { Container } from '../layout/Container';
import { SectionTitle } from './SectionTitle';
import { Card } from './Card';
import { WHY_AI_POINTS } from '@/lib/constants/why-ai';
import {
  CalendarClock,
  CheckCircle2,
  Files,
  Layers,
  QrCode,
  UserCheck,
  XCircle,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  UserCheck: <UserCheck className="w-5 h-5 text-emerald-400" />,
  QrCode: <QrCode className="w-5 h-5 text-teal-400" />,
  Layers: <Layers className="w-5 h-5 text-indigo-400" />,
  Files: <Files className="w-5 h-5 text-sky-400" />,
  CalendarClock: <CalendarClock className="w-5 h-5 text-amber-400" />,
};

export function WhyAISection() {
  return (
    <section id="why-ai" className="py-20 sm:py-28 relative bg-slate-950 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="DETERMINISTIC + AI HYBRID ENGINE"
          title="Why Traditional Rules Fail for Indian MSMEs"
          subtitle="Regex patterns and simple spreadsheet lookups break down when dealing with real-world Indian UPI payments. Setu bridges deterministic rules with AI reasoning."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHY_AI_POINTS.map((item, idx) => (
            <Card
              key={idx}
              variant="glass"
              className="p-6 border-slate-800/90 flex flex-col justify-between"
            >
              <div>
                {/* Header Icon + Challenge Title */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    {iconMap[item.iconName]}
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {item.challenge}
                  </h3>
                </div>

                {/* Rule Failure */}
                <div className="mb-4 p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 flex items-start gap-2.5">
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                      Rule-Based Regex Failure
                    </span>
                    <p className="text-xs text-rose-200/80 leading-relaxed mt-0.5">
                      {item.ruleBasedFailure}
                    </p>
                  </div>
                </div>

                {/* Setu AI Solution */}
                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      Setu AI Engine Solution
                    </span>
                    <p className="text-xs text-emerald-200/90 leading-relaxed mt-0.5">
                      {item.setuAiSolution}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
