'use client';

import React, { useState } from 'react';
import { Hero } from '@/components/ui/Hero';
import { UploadWorkspace } from '@/components/upload/UploadWorkspace';
import { LivePipelineAnimation } from '@/components/pipeline/LivePipelineAnimation';
import { KpiDashboard } from '@/components/ledger/KpiDashboard';
import { ExplainabilityPanel } from '@/components/agent/ExplainabilityPanel';
import { InteractiveDecisionTree } from '@/components/agent/InteractiveDecisionTree';
import { MultiSignalMeter } from '@/components/agent/MultiSignalMeter';
import { LedgerTable } from '@/components/ledger/LedgerTable';
import { ExportSection } from '@/components/ledger/ExportSection';
import { BeforeAfterBanner } from '@/components/ui/BeforeAfterBanner';
import { SmartBusinessInsights } from '@/components/ledger/SmartBusinessInsights';
import { AnalyticsDashboard } from '@/components/ledger/AnalyticsDashboard';
import { FraudDetectionPanel } from '@/components/ledger/FraudDetectionPanel';
import { ReportModal } from '@/components/ledger/ReportModal';
import { IntegrationsModal } from '@/components/ui/IntegrationsModal';
import { KeyboardShortcutsModal } from '@/components/ui/KeyboardShortcutsModal';
import { AskSetuChatDrawer } from '@/components/agent/AskSetuChatDrawer';
import { AgentPipelineSection } from '@/components/ui/AgentPipelineSection';
import { WhyAISection } from '@/components/ui/WhyAISection';
import { WhySetuSection } from '@/components/ui/WhySetuSection';
import { WorkflowSection } from '@/components/ui/WorkflowSection';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { useReconciliationSession } from '@/hooks/useReconciliationSession';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { AlertCircle, Keyboard, Link2, Printer, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const session = useReconciliationSession();
  const {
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
  } = session;

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isIntegrationsModalOpen, setIsIntegrationsModalOpen] = useState(false);

  // Wire global keyboard shortcuts
  const { isShortcutsModalOpen, setIsShortcutsModalOpen } = useKeyboardShortcuts({
    onRunDemo: runDemoMode,
    onFocusUpload: () => {
      document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' });
    },
    onExportCsv: () => exportData('csv'),
    onClearSelection: () => setSelectedEntry(null),
  });

  return (
    <div className="flex flex-col gap-0 w-full overflow-hidden">
      {/* 1. HERO SECTION */}
      <Hero />

      {/* 2. BEFORE VS AFTER TRANSFORMATION BANNER */}
      <BeforeAfterBanner />

      {/* 3. UPLOAD WORKSPACE SECTION */}
      <div id="upload" className="scroll-mt-16">
        <UploadWorkspace
          inputMode={inputMode}
          setInputMode={setInputMode}
          statementFile={statementFile}
          setStatementFile={setStatementFile}
          invoiceFile={invoiceFile}
          setInvoiceFile={setInvoiceFile}
          transactionText={transactionText}
          setTransactionText={setTransactionText}
          invoiceText={invoiceText}
          setInvoiceText={setInvoiceText}
          onRunReconciliation={runReconciliation}
          onRunDemo={runDemoMode}
          isProcessing={sessionState === 'PROCESSING'}
        />
      </div>

      {/* ERROR BANNER DISPLAY */}
      {sessionState === 'ERROR' && error && (
        <section className="py-8 bg-slate-950">
          <Container size="default">
            <Card variant="bordered" className="p-6 border-rose-500/40 bg-rose-950/20 text-rose-200 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
                <div className="flex flex-col">
                  <h4 className="text-base font-bold text-white">
                    Reconciliation Error ({error.error.code})
                  </h4>
                  <p className="text-xs text-rose-200/90 leading-relaxed mt-0.5">
                    {error.error.message}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button variant="outline" size="sm" onClick={resetSession} icon={<RotateCcw className="w-4 h-4" />}>
                  Reset Workspace
                </Button>
                <Button variant="glow" size="sm" onClick={runDemoMode} icon={<Sparkles className="w-4 h-4" />}>
                  🚀 Run Benchmark Demo Data Instead
                </Button>
              </div>
            </Card>
          </Container>
        </section>
      )}

      {/* 4. PROCESSING STATE & LIVE PIPELINE TRACE */}
      {(sessionState === 'PROCESSING' || sessionState === 'COMPLETED') && (
        <LivePipelineAnimation
          execution={response?.execution || null}
          completedStageCount={completedStageCount}
        />
      )}

      {/* 5. COMPLETED RESULTS DASHBOARD, INSIGHTS & LEDGER PANELS */}
      {sessionState === 'COMPLETED' && response && (
        <section id="results" className="py-16 bg-slate-950 scroll-mt-16 border-t border-slate-900">
          <Container size="default" className="flex flex-col gap-10">
            {/* Header & Control Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    Reconciliation Results & Audit Ledger
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono font-bold border border-emerald-500/20">
                      {response.requestId}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Processed in {response.metrics.processingTimeMs} ms with {Math.round(response.metrics.averageConfidence * 100)}% average confidence.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsIntegrationsModalOpen(true)}
                  icon={<Link2 className="w-4 h-4 text-sky-400" />}
                >
                  Connect ERP/Bank API
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsReportModalOpen(true)}
                  icon={<Printer className="w-4 h-4 text-emerald-400" />}
                >
                  Print / PDF Certificate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsShortcutsModalOpen(true)}
                  icon={<Keyboard className="w-4 h-4" />}
                >
                  Shortcuts (?)
                </Button>
                <Button variant="outline" size="sm" onClick={resetSession} icon={<RotateCcw className="w-4 h-4" />}>
                  New Run
                </Button>
              </div>
            </div>

            {/* KPI DASHBOARD CARDS */}
            <KpiDashboard metrics={response.metrics} summary={response.ledger.summary} />

            {/* SMART BUSINESS INSIGHTS CARD */}
            <SmartBusinessInsights ledger={response.ledger} />

            {/* ENTERPRISE FRAUD & ANOMALY DETECTION PANEL */}
            <FraudDetectionPanel ledger={response.ledger} />

            {/* ANALYTICS DASHBOARD & VISUAL CHARTS */}
            <AnalyticsDashboard
              metrics={response.metrics}
              ledger={response.ledger}
              execution={response.execution}
              issues={response.pipelineReport.validationIssues}
            />

            {/* EXPLAINABILITY PANEL DRAWER */}
            <ExplainabilityPanel entry={selectedEntry} />

            {/* INTERACTIVE DECISION TREE & MULTI-SIGNAL METERS FOR SELECTED ENTRY */}
            {selectedEntry && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  {'explainabilityGraph' in selectedEntry && (
                    <InteractiveDecisionTree graph={selectedEntry.explainabilityGraph} />
                  )}
                </div>
                <div className="lg:col-span-5">
                  <MultiSignalMeter
                    breakdown={selectedEntry.result.candidate.breakdown}
                    overallScore={selectedEntry.confidenceScore}
                  />
                </div>
              </div>
            )}

            {/* FILTERABLE LEDGER TABLE */}
            <LedgerTable
              ledger={response.ledger}
              activeTab={activeLedgerTab}
              setActiveTab={setActiveLedgerTab}
              selectedEntry={selectedEntry}
              onSelectEntry={setSelectedEntry}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          </Container>
        </section>
      )}

      {/* 6. EXPORT SECTION */}
      {sessionState === 'COMPLETED' && response && (
        <ExportSection onExport={exportData} requestId={response.requestId} />
      )}

      {/* 7. AGENTIC ARCHITECTURE & WHY SECTIONS */}
      <AgentPipelineSection />
      <WhyAISection />
      <WhySetuSection />
      <WorkflowSection />

      {/* FLOATING CONVERSATIONAL AI CHAT WIDGET */}
      <AskSetuChatDrawer response={response} />

      {/* MODALS */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        response={response}
      />
      <IntegrationsModal
        isOpen={isIntegrationsModalOpen}
        onClose={() => setIsIntegrationsModalOpen(false)}
      />
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />
    </div>
  );
}
