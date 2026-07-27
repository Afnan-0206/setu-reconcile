import React from 'react';
import { Container } from '../layout/Container';
import { Button } from './Button';
import { Badge } from './Badge';
import { ReconciliationPreviewCard } from './ReconciliationPreviewCard';
import { SITE_CONFIG } from '@/lib/constants/site';
import { ArrowRight, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { GithubIcon } from './GithubIcon';

export function Hero() {
  return (
    <section className="relative pt-12 pb-20 overflow-hidden">
      {/* Background Subtle Gradient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[200px] bg-teal-500/10 blur-[100px] rounded-full pointer-events-none" />

      <Container size="default" className="relative z-10">
        <div className="flex flex-col items-center text-center gap-6 max-w-4xl mx-auto mb-14 sm:mb-20">
          {/* Hackathon Badge */}
          <Badge
            variant="emerald"
            className="py-1.5 px-4 text-xs font-bold tracking-widest shadow-lg shadow-emerald-500/10"
            icon={<Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
          >
            AI-POWERED UPI RECONCILIATION FOR INDIAN MSMES
          </Badge>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl">
            Know Exactly Which Invoice Every{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
              UPI Payment
            </span>{' '}
            Belongs To.
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl">
            Upload your UPI statement and invoice list. Setu automatically finds matches,
            explains every decision with transparent reasoning, and highlights exceptions in under 60 seconds.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
            <a href="#preview" className="w-full sm:w-auto">
              <Button
                variant="glow"
                size="lg"
                className="w-full sm:w-auto text-base px-8 py-3.5 shadow-xl shadow-emerald-600/25"
                icon={<ArrowRight className="w-5 h-5" />}
              >
                Try Interactive Demo
              </Button>
            </a>
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto text-base px-6 py-3.5 border-slate-700 hover:bg-slate-900"
                icon={<GithubIcon className="w-5 h-5" />}
              >
                View on GitHub
              </Button>
            </a>
          </div>

          {/* Key Value Pill Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Transparent Rationale</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Zero Login Required</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Built for HDFC, ICICI, SBI & Paytm</span>
            </div>
          </div>
        </div>

        {/* Fake Reconciliation Preview Card immediately below Hero */}
        <div id="preview" className="scroll-mt-24">
          <ReconciliationPreviewCard />
        </div>
      </Container>
    </section>
  );
}
