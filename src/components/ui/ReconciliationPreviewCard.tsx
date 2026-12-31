'use client';

import React, { useState } from 'react';
import { ArrowRight, FileText, ReceiptText } from 'lucide-react';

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
      'Payer handle included in the example record',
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
  const partial = activeItem.invoiceAmount !== activeItem.upiAmount;
  return (
    <section className="w-full bg-white border border-[#d0d8cb] rounded-xl p-4 sm:p-6 lg:p-8" aria-labelledby="example-title">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b border-[#e1e6db]">
        <div>
          <span className="text-xs font-bold text-[#386749] uppercase tracking-wide">Sample data · Not a live result</span>
          <h2 id="example-title" className="text-xl font-bold text-[#24332a] mt-1">See how a match is explained</h2>
          <p className="text-sm mt-1 text-[#526454]">Choose an example to compare the invoice and payment records and their stated matching signals.</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0" role="group" aria-label="Choose example invoice">
          {DEMO_MATCHES.map(item => (
            <button key={item.id} type="button" aria-pressed={selectedId === item.id} onClick={() => setSelectedId(item.id)}
              className={`min-h-11 px-3 rounded-lg border text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205c3e] ${selectedId === item.id ? 'bg-[#205c3e] text-white border-[#205c3e]' : 'text-[#205c3e] border-[#aab9a7] bg-white hover:bg-[#e8efe5]'}`}>
              {item.invoiceNo}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_0.65fr_1fr] gap-3 sm:gap-4 py-5 items-stretch" aria-live="polite">
        <div className="min-w-0 rounded-lg bg-[#f5f4ed] border border-[#dde2d6] p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#526454]"><FileText className="w-4 h-4" aria-hidden="true" /> Expected invoice</p>
          <p className="text-2xl font-bold text-[#24332a] mt-3 tabular-nums">{activeItem.invoiceAmount}</p>
          <p className="font-medium text-[#24332a] break-words">{activeItem.invoiceCustomer}</p>
          <p className="text-sm text-[#526454] mt-2">{activeItem.invoiceNo} · {activeItem.invoiceDate}</p>
        </div>
        <div className="flex items-center justify-center gap-2 md:block text-center rounded-lg border border-[#d6e1cf] bg-[#e8efe5] p-4">
          <ArrowRight className="w-5 h-5 text-[#205c3e] mx-auto hidden md:block mb-2" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#205c3e]">{partial ? 'Partial payment' : 'Match candidate'}</p>
            <p className="text-3xl font-bold text-[#205c3e] tabular-nums mt-1">{activeItem.matchScore}%</p>
            <p className="text-xs text-[#526454] mt-1">Illustrative score</p>
          </div>
        </div>
        <div className="min-w-0 rounded-lg bg-[#f5f4ed] border border-[#dde2d6] p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#526454]"><ReceiptText className="w-4 h-4" aria-hidden="true" /> Received payment</p>
          <p className="text-2xl font-bold text-[#24332a] mt-3 tabular-nums">{activeItem.upiAmount}</p>
          <p className="font-medium text-[#24332a] break-words">{activeItem.upiPayer}</p>
          <p className="text-sm text-[#526454] mt-2">{activeItem.upiDate}</p>
          <p className="text-xs text-[#526454] break-all">Ref: {activeItem.upiUtr}</p>
        </div>
      </div>
      <div className="border-t border-[#e1e6db] pt-4">
        <h3 className="text-base font-semibold text-[#24332a]">Why this match was suggested</h3>
        <ul className="grid sm:grid-cols-2 gap-2 mt-3">
          {activeItem.reasons.map(reason => <li key={reason} className="text-sm text-[#425447] flex items-start gap-2"><span className="text-[#205c3e] font-bold" aria-hidden="true">·</span><span>{reason}</span></li>)}
        </ul>
        <p className="mt-4 text-xs text-[#526454]">Example only. Match scores are recommendations; check the source records before settling an invoice.</p>
      </div>
    </section>
  );
}
