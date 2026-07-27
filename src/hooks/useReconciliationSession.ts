'use client';

import { useState } from 'react';
import {
  PartialPaymentEntry,
  ReconciledEntry,
} from '@/lib/types/domain';
import {
  ReconciliationApiErrorResponse,
  ReconciliationApiSuccessResponse,
} from '@/lib/contracts/api';
import { playSuccessChime } from '@/lib/utils/audio';

export type SessionState = 'IDLE' | 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
export type InputTabMode = 'FILE' | 'PASTE';
export type LedgerTab = 'MATCHED' | 'PARTIAL' | 'UNMATCHED_TX' | 'UNMATCHED_INV' | 'DUPLICATES';

export function useReconciliationSession() {
  const [sessionState, setSessionState] = useState<SessionState>('IDLE');

  // Input states
  const [inputMode, setInputMode] = useState<InputTabMode>('FILE');
  const [statementFile, setStatementFile] = useState<File | null>(null);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [transactionText, setTransactionText] = useState<string>('');
  const [invoiceText, setInvoiceText] = useState<string>('');

  // API Response states
  const [response, setResponse] = useState<ReconciliationApiSuccessResponse | null>(null);
  const [error, setError] = useState<ReconciliationApiErrorResponse | null>(null);

  // UI Active State
  const [activeLedgerTab, setActiveLedgerTab] = useState<LedgerTab>('MATCHED');
  const [selectedEntry, setSelectedEntry] = useState<ReconciledEntry | PartialPaymentEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Animation Stage Tracker
  const [completedStageCount, setCompletedStageCount] = useState<number>(0);

  /**
   * Triggers main API call to POST /api/reconcile
   */
  const runReconciliation = async () => {
    setSessionState('PROCESSING');
    setError(null);
    setResponse(null);
    setCompletedStageCount(0);

    try {
      let bodyData: BodyInit;
      const headers: Record<string, string> = {};

      if (inputMode === 'FILE' && (statementFile || invoiceFile)) {
        const formData = new FormData();
        if (statementFile) formData.append('statement', statementFile);
        if (invoiceFile) formData.append('invoices', invoiceFile);
        bodyData = formData;
      } else {
        headers['Content-Type'] = 'application/json';
        bodyData = JSON.stringify({
          transactionContent: transactionText,
          invoiceContent: invoiceText,
        });
      }

      const res = await fetch('/api/reconcile', {
        method: 'POST',
        headers,
        body: bodyData,
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json as ReconciliationApiErrorResponse);
        setSessionState('ERROR');
      } else {
        const successData = json as ReconciliationApiSuccessResponse;
        setResponse(successData);

        // Animate stage transitions step by step
        const stages = successData.execution.stages;
        for (let i = 0; i <= stages.length; i++) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          setCompletedStageCount(i);
        }

        // Set default selected match if entries exist
        if (successData.ledger.matched.length > 0) {
          setSelectedEntry(successData.ledger.matched[0]);
        } else if (successData.ledger.partial.length > 0) {
          setSelectedEntry(successData.ledger.partial[0]);
        }

        playSuccessChime();
        setSessionState('COMPLETED');
      }
    } catch (err) {
      setError({
        success: false,
        requestId: `req_err_${Date.now()}`,
        error: {
          code: 'NETWORK_ERROR',
          message: err instanceof Error ? err.message : 'Network request failed',
          statusCode: 500,
        },
      });
      setSessionState('ERROR');
    }
  };

  /**
   * Triggers instant 100% fail-proof demo API call to POST /api/demo
   */
  const runDemoMode = async () => {
    setSessionState('PROCESSING');
    setError(null);
    setResponse(null);
    setCompletedStageCount(0);

    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json as ReconciliationApiErrorResponse);
        setSessionState('ERROR');
      } else {
        const successData = json as ReconciliationApiSuccessResponse;
        setResponse(successData);

        const stages = successData.execution.stages;
        for (let i = 0; i <= stages.length; i++) {
          await new Promise((resolve) => setTimeout(resolve, 180));
          setCompletedStageCount(i);
        }

        if (successData.ledger.matched.length > 0) {
          setSelectedEntry(successData.ledger.matched[0]);
        }

        playSuccessChime();
        setSessionState('COMPLETED');
      }
    } catch (err) {
      setError({
        success: false,
        requestId: `req_demo_err_${Date.now()}`,
        error: {
          code: 'DEMO_FAILED',
          message: err instanceof Error ? err.message : 'Demo request failed',
          statusCode: 500,
        },
      });
      setSessionState('ERROR');
    }
  };

  /**
   * Resets session state back to IDLE
   */
  const resetSession = () => {
    setSessionState('IDLE');
    setResponse(null);
    setError(null);
    setSelectedEntry(null);
    setCompletedStageCount(0);
  };

  /**
   * Client-side export handlers for CSV and JSON format
   */
  const exportData = (format: 'csv' | 'json') => {
    if (!response) return;

    if (format === 'json') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(response, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `setu_reconciliation_${response.requestId}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (format === 'csv') {
      const rows: string[][] = [
        ['Entry Type', 'Transaction ID', 'Date', 'Payer/Customer Name', 'Amount (INR)', 'UTR/Reference', 'Confidence Score', 'Tier', 'Recommendation'],
      ];

      for (const m of response.ledger.matched) {
        rows.push([
          'MATCHED',
          m.transaction.rawId,
          m.transaction.isoDate,
          `"${m.transaction.cleanPayerName}"`,
          m.transaction.amount.toString(),
          m.transaction.extractedUtr || '',
          `${Math.round(m.confidenceScore * 100)}%`,
          m.confidenceTier,
          m.result.recommendation,
        ]);
      }

      for (const p of response.ledger.partial) {
        rows.push([
          'PARTIAL',
          p.transaction.rawId,
          p.transaction.isoDate,
          `"${p.transaction.cleanPayerName}"`,
          p.paidAmount.toString(),
          p.transaction.extractedUtr || '',
          `${Math.round(p.confidenceScore * 100)}%`,
          p.result.confidenceTier,
          p.result.recommendation,
        ]);
      }

      for (const u of response.ledger.unmatchedTransactions) {
        rows.push([
          'UNMATCHED_TRANSACTION',
          u.rawId,
          u.isoDate,
          `"${u.cleanPayerName}"`,
          u.amount.toString(),
          u.extractedUtr || '',
          '0%',
          'UNMATCHED',
          'REJECT',
        ]);
      }

      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', encodeURI(csvContent));
      downloadAnchor.setAttribute('download', `setu_reconciliation_${response.requestId}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
  };

  return {
    sessionState,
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
    response,
    error,
    activeLedgerTab,
    setActiveLedgerTab,
    selectedEntry,
    setSelectedEntry,
    searchQuery,
    setSearchQuery,
    completedStageCount,
    runReconciliation,
    runDemoMode,
    resetSession,
    exportData,
  };
}
