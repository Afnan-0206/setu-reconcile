'use client';

import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import {
  Ledger,
  PartialPaymentEntry,
  ReconciledEntry,
} from '@/lib/types/domain';
import { formatCurrencyINR } from '@/lib/utils/currency';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type LedgerTab = 'MATCHED' | 'PARTIAL' | 'UNMATCHED_TX' | 'UNMATCHED_INV' | 'DUPLICATES';

interface LedgerTableProps {
  ledger: Ledger;
  activeTab: LedgerTab;
  setActiveTab: (tab: LedgerTab) => void;
  selectedEntry: ReconciledEntry | PartialPaymentEntry | null;
  onSelectEntry: (entry: ReconciledEntry | PartialPaymentEntry) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function LedgerTable({
  ledger,
  activeTab,
  setActiveTab,
  selectedEntry,
  onSelectEntry,
  searchQuery,
  setSearchQuery,
}: LedgerTableProps) {
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Tabs configuration
  const tabs = [
    { key: 'MATCHED' as LedgerTab, label: 'Matched Entries', count: ledger.summary.matchedCount, color: 'text-emerald-400' },
    { key: 'PARTIAL' as LedgerTab, label: 'Partial Payments', count: ledger.summary.partialCount, color: 'text-teal-300' },
    { key: 'UNMATCHED_TX' as LedgerTab, label: 'Unmatched Payments', count: ledger.summary.unmatchedTransactionsCount, color: 'text-amber-400' },
    { key: 'UNMATCHED_INV' as LedgerTab, label: 'Unmatched Invoices', count: ledger.summary.unmatchedInvoicesCount, color: 'text-sky-400' },
    { key: 'DUPLICATES' as LedgerTab, label: 'Duplicates Flagged', count: ledger.summary.duplicateFlagsCount, color: 'text-rose-400' },
  ];

  // Search filtering
  const query = (searchQuery || '').toLowerCase().trim();

  const filteredMatched = ledger.matched.filter(
    (m) =>
      !query ||
      (m.transaction.cleanPayerName || '').toLowerCase().includes(query) ||
      (m.invoice.cleanCustomerName || '').toLowerCase().includes(query) ||
      (m.invoice.invoiceNumber || '').toLowerCase().includes(query) ||
      (m.transaction.extractedUtr && m.transaction.extractedUtr.toLowerCase().includes(query))
  );

  const filteredPartial = ledger.partial.filter(
    (p) =>
      !query ||
      (p.transaction.cleanPayerName || '').toLowerCase().includes(query) ||
      (p.invoice.cleanCustomerName || '').toLowerCase().includes(query) ||
      (p.invoice.invoiceNumber || '').toLowerCase().includes(query)
  );

  const filteredUnmatchedTx = ledger.unmatchedTransactions.filter(
    (u) =>
      !query ||
      (u.cleanPayerName || '').toLowerCase().includes(query) ||
      (u.extractedUtr && u.extractedUtr.toLowerCase().includes(query))
  );

  const filteredUnmatchedInv = ledger.unmatchedInvoices.filter(
    (i) =>
      !query ||
      (i.cleanCustomerName || '').toLowerCase().includes(query) ||
      (i.invoiceNumber || '').toLowerCase().includes(query)
  );

  const filteredDuplicates = ledger.flaggedDuplicates.filter(
    (d) =>
      !query ||
      (d.reason || '').toLowerCase().includes(query) ||
      (d.utr || '').toLowerCase().includes(query)
  );

  return (
    <Card variant="glass" className="w-full border-slate-800 p-4 sm:p-6">
      {/* TOP TAB CONTROLS & SEARCH */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        {/* Tab Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5',
                activeTab === t.key
                  ? 'bg-slate-900 text-white border border-slate-700 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              )}
            >
              <span>{t.label}</span>
              <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-950 border border-slate-800', t.color)}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, UTR, invoice..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* TABLE CONTENT BY ACTIVE TAB */}
      <div className="overflow-x-auto pt-4">
        {/* TAB 1: MATCHED ENTRIES */}
        {activeTab === 'MATCHED' && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono text-[10px] bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Payer & Invoice Entity</th>
                <th className="p-3">Reference / UTR</th>
                <th className="p-3 text-right">Amount (INR)</th>
                <th className="p-3 text-center">Confidence</th>
                <th className="p-3 text-center">Decision</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMatched.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No matched entries found matching filter.
                  </td>
                </tr>
              ) : (
                filteredMatched.map((item) => {
                  const isSelected = selectedEntry?.transaction.id === item.transaction.id;
                  const isExpanded = expandedRowId === item.entryId;

                  return (
                    <React.Fragment key={item.entryId}>
                      <tr
                        onClick={() => onSelectEntry(item)}
                        className={cn(
                          'hover:bg-slate-900/60 cursor-pointer transition-colors',
                          isSelected && 'bg-slate-900/90 border-l-2 border-l-emerald-500'
                        )}
                      >
                        <td className="p-3 font-mono text-slate-400">{item.transaction.isoDate}</td>
                        <td className="p-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-white">{item.transaction.cleanPayerName}</span>
                            <span className="text-[11px] text-slate-400">
                              Invoice: <span className="text-sky-400 font-mono">{item.invoice.invoiceNumber}</span> ({item.invoice.cleanCustomerName})
                            </span>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-slate-400">{item.transaction.extractedUtr || 'N/A'}</td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-400">
                          {formatCurrencyINR(item.transaction.amount)}
                        </td>
                        <td className="p-3 text-center">
                          <Badge tier={item.confidenceTier} variant="tier">
                            {Math.round(item.confidenceScore * 100)}%
                          </Badge>
                        </td>
                        <td className="p-3 text-center font-mono text-[10px] text-emerald-300 font-bold uppercase">
                          {item.result.recommendation}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedRowId(isExpanded ? null : item.entryId);
                              }}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400"
                            >
                              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectEntry(item);
                              }}
                              className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-[10px] font-bold flex items-center gap-1 border border-emerald-500/20"
                            >
                              <Eye className="w-3 h-3" /> Decision Tree
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* EXPANDABLE ROW DETAILED REASONING */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 border-b border-slate-800">
                          <td colSpan={7} className="p-4">
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Match Rationale & Evidence:
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                                {item.result.humanReadableExplanation.map((exp, idx) => (
                                  <div key={idx} className="flex items-center gap-2 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    <span>{exp}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {/* TAB 2: PARTIAL PAYMENTS */}
        {activeTab === 'PARTIAL' && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono text-[10px] bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Payer & Invoice</th>
                <th className="p-3 text-right">Paid Amount</th>
                <th className="p-3 text-right">Invoice Total</th>
                <th className="p-3 text-right">Remaining Open Balance</th>
                <th className="p-3 text-center">Score</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredPartial.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No partial payment entries found.
                  </td>
                </tr>
              ) : (
                filteredPartial.map((item) => (
                  <tr key={item.entryId} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3 font-mono text-slate-400">{item.transaction.isoDate}</td>
                    <td className="p-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-white">{item.transaction.cleanPayerName}</span>
                        <span className="text-[11px] text-slate-400">Invoice: {item.invoice.invoiceNumber}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-teal-300">{formatCurrencyINR(item.paidAmount)}</td>
                    <td className="p-3 text-right font-mono text-slate-300">{formatCurrencyINR(item.invoiceTotal)}</td>
                    <td className="p-3 text-right font-mono text-amber-400 font-bold">{formatCurrencyINR(item.remainingBalance)}</td>
                    <td className="p-3 text-center">
                      <Badge variant="amber">{Math.round(item.confidenceScore * 100)}%</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectEntry(item)}
                        className="px-2 py-1 rounded bg-teal-500/10 text-teal-300 hover:bg-teal-500/20 text-[10px] font-bold border border-teal-500/20"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* TAB 3: UNMATCHED TRANSACTIONS */}
        {activeTab === 'UNMATCHED_TX' && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono text-[10px] bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Payer Name</th>
                <th className="p-3">Raw Narration</th>
                <th className="p-3">UTR</th>
                <th className="p-3 text-right">Amount (INR)</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUnmatchedTx.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No unmatched transactions in pool.
                  </td>
                </tr>
              ) : (
                filteredUnmatchedTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/60">
                    <td className="p-3 font-mono text-slate-400">{tx.isoDate}</td>
                    <td className="p-3 font-bold text-white">{tx.cleanPayerName}</td>
                    <td className="p-3 text-slate-400 font-mono text-[11px] max-w-xs truncate">{tx.normalizedNarration}</td>
                    <td className="p-3 font-mono text-slate-400">{tx.extractedUtr || 'N/A'}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-200">{formatCurrencyINR(tx.amount)}</td>
                    <td className="p-3 text-center">
                      <Badge variant="amber">UNMATCHED</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* TAB 4: UNMATCHED INVOICES */}
        {activeTab === 'UNMATCHED_INV' && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono text-[10px] bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="p-3">Issue Date</th>
                <th className="p-3">Invoice Number</th>
                <th className="p-3">Customer Name</th>
                <th className="p-3 text-right">Open Amount</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUnmatchedInv.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No open unpaid invoices remaining.
                  </td>
                </tr>
              ) : (
                filteredUnmatchedInv.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-900/60">
                    <td className="p-3 font-mono text-slate-400">{inv.isoDate}</td>
                    <td className="p-3 font-mono font-bold text-sky-400">{inv.invoiceNumber}</td>
                    <td className="p-3 font-bold text-white">{inv.cleanCustomerName}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-200">{formatCurrencyINR(inv.amount)}</td>
                    <td className="p-3 text-center">
                      <Badge variant="slate">UNPAID</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* TAB 5: DUPLICATES */}
        {activeTab === 'DUPLICATES' && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono text-[10px] bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="p-3">Flag ID</th>
                <th className="p-3">UTR Reference</th>
                <th className="p-3">Primary TX ID</th>
                <th className="p-3">Duplicate TX ID</th>
                <th className="p-3">Audit Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredDuplicates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    Zero duplicate payment flags detected.
                  </td>
                </tr>
              ) : (
                filteredDuplicates.map((dup) => (
                  <tr key={dup.flagId} className="hover:bg-slate-900/60">
                    <td className="p-3 font-mono text-slate-400">{dup.flagId}</td>
                    <td className="p-3 font-mono font-bold text-amber-400">{dup.utr}</td>
                    <td className="p-3 font-mono text-slate-300">{dup.primaryTransactionId}</td>
                    <td className="p-3 font-mono text-rose-400 font-bold">{dup.duplicateTransactionId}</td>
                    <td className="p-3 text-slate-300">{dup.reason}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}
