'use client';

import React from 'react';
import { Card } from './Card';
import { Container } from '../layout/Container';
import { CheckCircle2, Clock, FileSpreadsheet, Flame, Sparkles, XCircle } from 'lucide-react';

export function BeforeAfterBanner() {
  return (
    <section className="py-12 bg-slate-950/80 border-t border-b border-slate-900">
      <Container size="default">
        <div className="flex flex-col gap-6 max-w-5xl mx-auto">
          <div className="text-center flex flex-col items-center gap-2">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              The Setu Transformation
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              From Manual Spreadsheet Chaos to 6-Second Automated Settlement
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              See how Setu replaces hours of tedious line-by-line manual audit with deterministic AI agent explainability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            {/* BEFORE CARD */}
            <Card
              variant="bordered"
              className="md:col-span-5 p-5 border-rose-500/30 bg-rose-950/10 flex flex-col gap-3.5 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  Legacy Workflow (Before)
                </span>
                <span className="text-[11px] font-mono text-rose-300 font-bold bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                  35+ Minutes Batch
                </span>
              </div>

              <div className="flex flex-col gap-2.5 pt-1 text-xs">
                <div className="flex items-start gap-2 text-rose-200/90">
                  <FileSpreadsheet className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>Manual line-by-line matching of bank CSV exports against ERP invoices.</span>
                </div>
                <div className="flex items-start gap-2 text-rose-200/90">
                  <Clock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>High friction on typos, partial payments, and truncated Paytm/GPay narrations.</span>
                </div>
                <div className="flex items-start gap-2 text-rose-200/90">
                  <Flame className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>Hidden duplicate UTR credits and uncollected customer balances go unnoticed.</span>
                </div>
              </div>
            </Card>

            {/* ARROW ICON / VS BADGE */}
            <div className="md:col-span-1 flex items-center justify-center py-2 md:py-0">
              <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 text-emerald-400 flex items-center justify-center font-black text-xs font-mono shadow-xl">
                VS
              </div>
            </div>

            {/* AFTER CARD */}
            <Card
              variant="gradient"
              className="md:col-span-5 p-5 border-emerald-500/40 shadow-xl shadow-emerald-950/40 flex flex-col gap-3.5 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Setu AI Pipeline (After)
                </span>
                <span className="text-[11px] font-mono text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                  ⚡ 6-Second Latency
                </span>
              </div>

              <div className="flex flex-col gap-2.5 pt-1 text-xs">
                <div className="flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>1-Click Upload or Paste → 8-Stage Autonomous Pipeline execution trace.</span>
                </div>
                <div className="flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>95%+ Automated reconciliation rate with 7-node transparent decision tree reasoning.</span>
                </div>
                <div className="flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>AI Accountant Review Agent recommendations & instant duplicate UTR detection.</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
