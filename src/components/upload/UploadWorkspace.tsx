'use client';

import React, { useRef, useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Container } from '../layout/Container';
import { SectionTitle } from '../ui/SectionTitle';
import {
  CheckCircle2,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Play,
  QrCode,
  Sparkles,
  Trash2,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface UploadWorkspaceProps {
  inputMode: 'FILE' | 'PASTE';
  setInputMode: (mode: 'FILE' | 'PASTE') => void;
  statementFile: File | null;
  setStatementFile: (file: File | null) => void;
  invoiceFile: File | null;
  setInvoiceFile: (file: File | null) => void;
  transactionText: string;
  setTransactionText: (text: string) => void;
  invoiceText: string;
  setInvoiceText: (text: string) => void;
  onRunReconciliation: () => void;
  onRunDemo: () => void;
  isProcessing: boolean;
}

export function UploadWorkspace({
  inputMode,
  setInputMode,
  statementFile,
  setStatementFile,
  invoiceFile,
  setInvoiceFile,
  transactionText,
  setTransactionText,
  invoiceText,
  setInvoiceText,
  onRunReconciliation,
  onRunDemo,
  isProcessing,
}: UploadWorkspaceProps) {
  const statementInputRef = useRef<HTMLInputElement>(null);
  const invoiceInputRef = useRef<HTMLInputElement>(null);

  const [txDragActive, setTxDragActive] = useState(false);
  const [invDragActive, setInvDragActive] = useState(false);

  const handleStatementDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setTxDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setStatementFile(e.dataTransfer.files[0]);
    }
  };

  const handleInvoiceDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setInvDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setInvoiceFile(e.dataTransfer.files[0]);
    }
  };

  const canRunReconciliation =
    inputMode === 'FILE'
      ? statementFile !== null || invoiceFile !== null
      : transactionText.trim().length > 0 || invoiceText.trim().length > 0;

  return (
    <section id="workspace" className="py-16 sm:py-24 relative bg-slate-950 scroll-mt-16">
      <Container size="default">
        <SectionTitle
          badge="RECONCILIATION WORKSPACE"
          title="Upload Statements & Invoices"
          subtitle="Upload raw bank statements or paste WhatsApp/SMS transaction notes alongside your open sales ledger."
        />

        <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
          {/* Top Controls: Mode Switcher & Instant Demo Trigger */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            {/* Mode Switcher Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setInputMode('FILE')}
                className={cn(
                  'flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all w-1/2 sm:w-auto',
                  inputMode === 'FILE'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>CSV File Upload</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode('PASTE')}
                className={cn(
                  'flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all w-1/2 sm:w-auto',
                  inputMode === 'PASTE'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <FileCode2 className="w-4 h-4" />
                <span>Paste Raw Text / SMS</span>
              </button>
            </div>

            {/* Instant Demo Button */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <span className="text-xs text-slate-400 hidden lg:inline">
                No files ready?
              </span>
              <Button
                variant="glow"
                size="sm"
                onClick={onRunDemo}
                disabled={isProcessing}
                className="w-full sm:w-auto bg-gradient-to-r from-teal-500 to-emerald-600 shadow-md shadow-emerald-600/20"
                icon={<Sparkles className="w-4 h-4 text-white" />}
              >
                Load Benchmark Demo Data
              </Button>
            </div>
          </div>

          {/* MAIN UPLOAD / PASTE WORKSPACE CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LEFT CARD: TRANSACTION INPUT */}
            <Card variant="glass" className="p-6 border-slate-800/90 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      1. UPI Bank Statement
                    </h3>
                  </div>
                  <Badge variant="emerald" className="text-[10px]">
                    {inputMode === 'FILE' ? 'CSV / XLS' : 'SMS / Paste'}
                  </Badge>
                </div>

                {inputMode === 'FILE' ? (
                  // FILE DROPZONE FOR STATEMENT
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setTxDragActive(true);
                    }}
                    onDragLeave={() => setTxDragActive(false)}
                    onDrop={handleStatementDrop}
                    onClick={() => statementInputRef.current?.click()}
                    className={cn(
                      'border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 min-h-[180px]',
                      txDragActive
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : statementFile
                        ? 'border-emerald-500/40 bg-slate-900/80'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                    )}
                  >
                    <input
                      ref={statementInputRef}
                      type="file"
                      accept=".csv,.txt,.xls,.xlsx"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setStatementFile(e.target.files[0]);
                        }
                      }}
                    />

                    {statementFile ? (
                      <div className="flex flex-col items-center gap-2 w-full">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-white break-all max-w-[240px]">
                          {statementFile.name}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {(statementFile.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setStatementFile(null);
                          }}
                          className="mt-2 text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove file
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-200">
                            Drop UPI statement CSV here
                          </span>
                          <span className="text-xs text-slate-400">
                            or click to browse HDFC, ICICI, SBI, Paytm files
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  // TEXTAREA FOR RAW STATEMENT PASTE
                  <div className="flex flex-col gap-2">
                    <label htmlFor="txText" className="text-xs font-medium text-slate-400">
                      Paste SMS or bank transaction text lines:
                    </label>
                    <textarea
                      id="txText"
                      rows={7}
                      value={transactionText}
                      onChange={(e) => setTransactionText(e.target.value)}
                      placeholder="e.g. Rs 8,500 credited by Rahul Sharma UPI/420918274092&#10;Received Rs 14200 via Paytm from Aman Gupta Ref: 420918291048"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500/50 resize-none"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Supported: CSV, Text, WhatsApp SMS</span>
                <span className="text-emerald-400 font-medium">10MB Max</span>
              </div>
            </Card>

            {/* RIGHT CARD: INVOICE INPUT */}
            <Card variant="glass" className="p-6 border-slate-800/90 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                      <FileText className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      2. Open Invoice List
                    </h3>
                  </div>
                  <Badge variant="indigo" className="text-[10px]">
                    {inputMode === 'FILE' ? 'CSV / XLS' : 'Text / Paste'}
                  </Badge>
                </div>

                {inputMode === 'FILE' ? (
                  // FILE DROPZONE FOR INVOICE
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setInvDragActive(true);
                    }}
                    onDragLeave={() => setInvDragActive(false)}
                    onDrop={handleInvoiceDrop}
                    onClick={() => invoiceInputRef.current?.click()}
                    className={cn(
                      'border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 min-h-[180px]',
                      invDragActive
                        ? 'border-sky-400 bg-sky-500/10'
                        : invoiceFile
                        ? 'border-sky-500/40 bg-slate-900/80'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                    )}
                  >
                    <input
                      ref={invoiceInputRef}
                      type="file"
                      accept=".csv,.txt,.xls,.xlsx"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setInvoiceFile(e.target.files[0]);
                        }
                      }}
                    />

                    {invoiceFile ? (
                      <div className="flex flex-col items-center gap-2 w-full">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-white break-all max-w-[240px]">
                          {invoiceFile.name}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {(invoiceFile.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInvoiceFile(null);
                          }}
                          className="mt-2 text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove file
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-200">
                            Drop open invoices CSV here
                          </span>
                          <span className="text-xs text-slate-400">
                            or click to browse sales ledger export
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  // TEXTAREA FOR RAW INVOICE PASTE
                  <div className="flex flex-col gap-2">
                    <label htmlFor="invText" className="text-xs font-medium text-slate-400">
                      Paste invoice ledger CSV or text lines:
                    </label>
                    <textarea
                      id="invText"
                      rows={7}
                      value={invoiceText}
                      onChange={(e) => setInvoiceText(e.target.value)}
                      placeholder="e.g. INV-104, 14/10/2026, M/s Sharma Traders, 8500&#10;INV-209, 18/10/2026, Gupta Enterprises, 14200"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500/50 resize-none"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Fields: Invoice No, Customer, Amount, Date</span>
                <span className="text-sky-400 font-medium">10MB Max</span>
              </div>
            </Card>
          </div>

          {/* PRIMARY RECONCILIATION EXECUTION TRIGGER */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <Button
              variant="glow"
              size="lg"
              onClick={onRunReconciliation}
              disabled={!canRunReconciliation || isProcessing}
              className={cn(
                'w-full sm:w-auto px-10 py-4 text-base font-bold tracking-wide shadow-xl shadow-emerald-600/25',
                (!canRunReconciliation || isProcessing) && 'opacity-50 cursor-not-allowed'
              )}
              icon={isProcessing ? <Zap className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            >
              {isProcessing ? 'Executing 8-Stage Pipeline...' : 'Run Reconciliation Pipeline'}
            </Button>
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Processes 500+ records with transparent reasoning in &lt; 60 seconds
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
