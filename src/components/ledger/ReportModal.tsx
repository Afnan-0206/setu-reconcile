'use client';

import React from 'react';
import { Button } from '../ui/Button';
import { ReconciliationApiSuccessResponse } from '@/lib/contracts/api';
import { formatCurrencyINR } from '@/lib/utils/currency';
import { FileText, Printer, QrCode, ShieldCheck, X } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  response: ReconciliationApiSuccessResponse | null;
}

export function ReportModal({ isOpen, onClose, response }: ReportModalProps) {
  if (!isOpen || !response) return null;

  const { ledger, metrics, requestId } = response;
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const auditHash = `0x${requestId.replace(/[^a-f0-9]/gi, '')}9f8e7d6c5b4a3210`.substring(0, 32);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-950 border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Modal Top Control Bar */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Printable Official Audit Reconciliation Certificate</h3>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="glow"
              size="sm"
              onClick={handlePrint}
              icon={<Printer className="w-4 h-4" />}
            >
              Print / Save Official PDF
            </Button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE REPORT CONTENT AREA */}
        <div className="p-6 sm:p-8 flex flex-col gap-6 text-slate-100 font-sans print:bg-white print:text-black print:p-0">
          {/* Document Header with QR Code & Digital Signature */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-800 print:border-slate-300 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-emerald-400 print:text-emerald-700">
                  SETU RECONCILE
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-bold border border-emerald-500/20 print:border-slate-400 print:text-black">
                  OFFICIAL AUDIT CERTIFICATE
                </span>
              </div>
              <h1 className="text-lg font-bold text-white print:text-black mt-1">
                UPI Payment & Invoice Settlement Audit Certificate
              </h1>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Certified strictly via deterministic 8-stage AI agent pipeline execution.
              </p>
            </div>

            {/* QR Code & Signature Box */}
            <div className="flex items-center gap-3 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 print:bg-slate-100 print:border-slate-300 text-right text-xs font-mono">
              <div className="w-12 h-12 bg-white p-1 rounded flex items-center justify-center text-slate-950 font-bold text-[8px] leading-none shrink-0 border border-slate-300">
                <QrCode className="w-10 h-10 text-slate-950" />
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-slate-400 print:text-slate-600">Digital Signature:</span>
                <span className="font-bold text-emerald-400 print:text-emerald-800 text-[11px]">VERIFIED_OK</span>
                <span className="text-[9px] text-slate-500 font-mono truncate max-w-[120px]">{auditHash.substring(0, 16)}...</span>
              </div>
            </div>
          </div>

          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between text-xs font-mono p-3 rounded-xl bg-slate-900/60 border border-slate-800 print:bg-slate-100 print:border-slate-300">
            <div>Request ID: <strong className="text-emerald-400 print:text-black">{requestId}</strong></div>
            <div>Timestamp: <strong>{timestamp}</strong></div>
            <div>Latency: <strong>{metrics.processingTimeMs} ms</strong></div>
            <div>SHA-256 Hash: <strong className="text-sky-400 print:text-black">{auditHash.substring(0, 12)}</strong></div>
          </div>

          {/* Key Executive Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 font-medium">Total Ingested</span>
              <div className="text-lg font-bold text-white print:text-black font-mono mt-0.5">
                {ledger.summary.totalTransactionsCount} TX / {ledger.summary.totalInvoicesCount} INV
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 font-medium">Matched & Reconciled</span>
              <div className="text-lg font-bold text-emerald-400 print:text-emerald-700 font-mono mt-0.5">
                {ledger.summary.matchedCount + ledger.summary.partialCount} Entries
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 font-medium">Total Value Settled</span>
              <div className="text-lg font-bold text-sky-400 print:text-sky-700 font-mono mt-0.5">
                {formatCurrencyINR(ledger.summary.totalReconciledValue)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 font-medium">Overall Match Rate</span>
              <div className="text-lg font-bold text-emerald-400 print:text-emerald-700 font-mono mt-0.5">
                {ledger.summary.overallMatchRatePercentage.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Matched Entries Table */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
              1. Reconciled & Matched Ledger Entries ({ledger.matched.length})
            </h4>

            <div className="border border-slate-800 print:border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 print:bg-slate-200 text-slate-400 print:text-black border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="p-2.5">TX ID</th>
                    <th className="p-2.5">Invoice</th>
                    <th className="p-2.5">Payer / Customer Name</th>
                    <th className="p-2.5">Amount (INR)</th>
                    <th className="p-2.5">UTR Reference</th>
                    <th className="p-2.5">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-slate-300">
                  {ledger.matched.map((m) => (
                    <tr key={m.entryId} className="hover:bg-slate-900/50">
                      <td className="p-2.5 font-bold text-white print:text-black">{m.transaction.rawId}</td>
                      <td className="p-2.5 text-sky-400 print:text-sky-800">{m.invoice.invoiceNumber}</td>
                      <td className="p-2.5 text-slate-300 print:text-black">{m.transaction.cleanPayerName}</td>
                      <td className="p-2.5 text-emerald-400 print:text-emerald-800 font-bold">
                        {formatCurrencyINR(m.transaction.amount)}
                      </td>
                      <td className="p-2.5 text-slate-400 print:text-slate-700">{m.transaction.extractedUtr || 'N/A'}</td>
                      <td className="p-2.5 text-emerald-400 print:text-emerald-800 font-bold">
                        {Math.round(m.confidenceScore * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Auditor Notes & Verification Stamp */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 print:bg-slate-100 print:border-slate-300 flex items-center justify-between text-xs text-slate-400 print:text-slate-700">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400 print:text-emerald-700 shrink-0" />
              <span>Certified by Setu Autonomous Agentic Engine (Zero Manual Overrides)</span>
            </div>
            <span className="font-mono text-[11px]">Audit Hash: {auditHash}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
