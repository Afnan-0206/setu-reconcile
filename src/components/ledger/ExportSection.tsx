'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Container } from '../layout/Container';
import { Download, FileCode, FileSpreadsheet } from 'lucide-react';

interface ExportSectionProps {
  onExport: (format: 'csv' | 'json') => void;
  requestId: string;
}

export function ExportSection({ onExport, requestId }: ExportSectionProps) {
  return (
    <section className="py-12 bg-slate-950/80 border-t border-slate-900">
      <Container size="default">
        <Card
          variant="gradient"
          className="p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-emerald-500/30"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Export Audit-Ready Reconciliation Ledger
                <span className="text-xs px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono font-bold border border-emerald-500/30">
                  {requestId}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Download structured reconciliation ledgers formatted for accounting software, GST filing, or audit compliance.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              size="md"
              onClick={() => onExport('csv')}
              className="w-full sm:w-auto border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
              icon={<FileSpreadsheet className="w-4 h-4" />}
            >
              Export Reconciled CSV
            </Button>
            <Button
              variant="glow"
              size="md"
              onClick={() => onExport('json')}
              className="w-full sm:w-auto"
              icon={<FileCode className="w-4 h-4" />}
            >
              Export JSON Audit Report
            </Button>
          </div>
        </Card>
      </Container>
    </section>
  );
}
