'use client';

import React from 'react';
import { Container } from '../layout/Container';
import { SectionTitle } from './SectionTitle';
import { Card } from './Card';
import { Badge } from './Badge';
import { WHY_SETU_POINTS } from '@/lib/constants/why-setu';
import { Building2, Eye, Lock, Timer, Zap } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-6 h-6 text-emerald-400" />,
  Eye: <Eye className="w-6 h-6 text-teal-400" />,
  Zap: <Zap className="w-6 h-6 text-amber-400" />,
  Lock: <Lock className="w-6 h-6 text-indigo-400" />,
  Timer: <Timer className="w-6 h-6 text-sky-400" />,
};

export function WhySetuSection() {
  return (
    <section id="why-setu" className="py-20 sm:py-28 relative bg-slate-950/80 border-t border-slate-900 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="VALUE PROPOSITION"
          title="Why Indian MSMEs Choose Setu"
          subtitle="Designed from the ground up for Indian business payment realities with privacy, speed, and explainability at its core."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHY_SETU_POINTS.map((item, idx) => (
            <Card
              key={idx}
              variant="glass"
              className="p-6 border-slate-800/80 flex flex-col justify-between hover:border-emerald-500/40 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                    {iconMap[item.iconName]}
                  </div>
                  <Badge variant="emerald" className="text-[10px] font-mono">
                    {item.highlight}
                  </Badge>
                </div>

                <h3 className="text-lg font-bold text-white tracking-tight mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
