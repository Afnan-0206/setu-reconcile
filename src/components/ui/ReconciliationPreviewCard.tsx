'use client';

import React, { useState } from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Info,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface DemoItem {
  id: string;
  invoiceNo: string;
  invoiceAmount: string;
  invoiceCustomer: string;
  invoiceDate: string;
  upiPayer: string;
  upiVpa: string;
  upiUtr: string;
  upiAmount: string;
  upiDate: string;
  matchScore: number;
  tier: 'EXACT' | 'HIGH' | 'MEDIUM';
  reasons: string[];
}

const DEMO_MATCHES: DemoItem[] = [
  {
    id: 'demo-1',
    invoiceNo: 'INV-104',
    invoiceAmount: '₹8,500',
    invoiceCustomer: 'M/s Sharma Traders',
    invoiceDate: '14 Oct 2026',
    upiPayer: 'Rahul Sharma',
    upiVpa: 'rahul.sharma@okicici',
    upiUtr: '420918274092',
    upiAmount: '₹8,500',
    upiDate: '15 Oct 2026',
    matchScore: 96,
    tier: 'EXACT',
    reasons: [
      'Amount matched exactly (₹8,500.00)',
      'Name similarity 92% ("Rahul Sharma" → "M/s Sharma Traders")',
      'Date within 24 hours (14 Oct vs 15 Oct)',
      'UPI VPA handle validated',
    ],
  },
  {
    id: 'demo-2',
    invoiceNo: 'INV-209',
    invoiceAmount: '₹14,200',
    invoiceCustomer: 'Gupta Enterprises',
    invoiceDate: '18 Oct 2026',
    upiPayer: 'Aman Gupta',
    upiVpa: 'amangupta@paytm',
    upiUtr: '420918291048',
    upiAmount: '₹14,200',
    upiDate: '18 Oct 2026',
    matchScore: 99,
    tier: 'EXACT',
    reasons: [
      'Amount matched exactly (₹14,200.00)',
      'Explicit UTR reference tag in UPI note',
      'Same-day settlement timestamp',
    ],
  },
  {
    id: 'demo-3',
    invoiceNo: 'INV-312',
    invoiceAmount: '₹22,000',
    invoiceCustomer: 'Verma Digital Press',
    invoiceDate: '20 Oct 2026',
    upiPayer: 'Rajesh Verma (Part 1)',
    upiVpa: 'rverma@sbi',
    upiUtr: '420918304911',
    upiAmount: '₹12,000',
    upiDate: '21 Oct 2026',
    matchScore: 78,
    tier: 'HIGH',
    reasons: [
      'Partial Payment candidate (₹12,000 of ₹22,000)',
      'Name similarity 95% ("Rajesh Verma")',
      'Remaining balance tracked: ₹10,000 open',
    ],
  },
];

export function ReconciliationPreviewCard() {
  const [selectedId, setSelectedId] = useState<string>('demo-1');
  const activeItem = DEMO_MATCHES.find((item) => item.id === selectedId) || DEMO_MATCHES[0];

  return (
    <Card variant="gradient" className="w-full max-w-5xl mx-auto border-emerald-500/30 p-4 sm:p-6 lg:p-8 shadow-2xl shadow-emerald-950/20">
      {/* Top Banner Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Live Reconciliation Preview
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-medium border border-emerald-500/20">
                Interactive Engine
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              See how Setu extracts, matches, and explains UPI bank statements against invoices.
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
          {DEMO_MATCHES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
                selectedId === item.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              )}
            >
              {item.invoiceNo}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Invoice <-> Match <-> UPI */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-6 items-center">
        {/* Left Side: Invoice Entity */}
        <div className="md:col-span-4 bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              Expected Invoice
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-mono border border-sky-500/20 font-bold">
              {activeItem.invoiceNo}
            </span>
          </div>

          <div className="pt-2 flex flex-col">
            <span className="text-2xl font-black text-white font-mono tracking-tight">
              {activeItem.invoiceAmount}
            </span>
            <span className="text-sm font-semibold text-slate-200 mt-1">
              {activeItem.invoiceCustomer}
            </span>
            <span className="text-xs text-slate-400 mt-0.5">
              Issued: {activeItem.invoiceDate}
            </span>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
            <span>Ledger Status</span>
            <span className="text-amber-400 font-medium">Pending Match</span>
          </div>
        </div>

        {/* Center: Match Indicator & Score Badge */}
        <div className="md:col-span-4 flex flex-col items-center justify-center gap-3 py-2">
          <div className="flex items-center gap-2 text-slate-500">
            <div className="h-px w-12 bg-slate-800" />
            <ArrowRight className="w-4 h-4 text-emerald-400 animate-pulse" />
            <div className="h-px w-12 bg-slate-800" />
          </div>

          {/* Match Score Display */}
          <div className="flex flex-col items-center bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-4 w-full text-center shadow-lg shadow-emerald-500/5">
            <Badge tier={activeItem.tier} variant="tier" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
              {activeItem.tier} MATCH
            </Badge>
            <span className="text-3xl font-black text-emerald-400 font-mono mt-2 tracking-tight">
              {activeItem.matchScore}%
            </span>
            <span className="text-[11px] font-medium text-slate-400 mt-0.5">
              AI Confidence Score
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-500">
            <div className="h-px w-12 bg-slate-800" />
            <ArrowRight className="w-4 h-4 text-emerald-400 animate-pulse" />
            <div className="h-px w-12 bg-slate-800" />
          </div>
        </div>

        {/* Right Side: UPI Payment Entity */}
        <div className="md:col-span-4 bg-slate-950/80 rounded-2xl p-5 border border-slate-800/80 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
              Received UPI Payment
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20 font-bold">
              BANK CREDIT
            </span>
          </div>

          <div className="pt-2 flex flex-col">
            <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
              {activeItem.upiAmount}
            </span>
            <span className="text-sm font-semibold text-slate-200 mt-1">
              {activeItem.upiPayer}
            </span>
            <span className="text-xs text-slate-400 font-mono mt-0.5">
              VPA: {activeItem.upiVpa}
            </span>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
            <span>UTR: {activeItem.upiUtr}</span>
            <span>{activeItem.upiDate}</span>
          </div>
        </div>
      </div>

      {/* Bottom Box: Transparent Reasoning Breakdown */}
      <div className="mt-6 pt-5 border-t border-slate-800/80 bg-slate-950/40 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-400" />
            Transparent AI Reasoning & Evidence
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Rule + Fuzzy Score
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {activeItem.reasons.map((reason, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 text-xs text-slate-200 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/60"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{reason}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
