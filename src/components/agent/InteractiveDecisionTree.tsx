'use client';

import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { ExplainabilityGraph } from '@/lib/types/domain';
import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface InteractiveDecisionTreeProps {
  graph: ExplainabilityGraph;
}

export function InteractiveDecisionTree({ graph }: InteractiveDecisionTreeProps) {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    [graph.rootNodes[0]?.nodeId || '']: true,
    [graph.rootNodes[1]?.nodeId || '']: true,
  });

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  return (
    <Card variant="glass" className="p-5 border-teal-500/30 bg-slate-950/90 flex flex-col gap-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
            <Sparkles className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            Interactive Visual Decision Tree Diagram
            <span className="text-[10px] px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 font-mono border border-teal-500/20">
              EXPANDABLE NODES
            </span>
          </h4>
        </div>
        <span className="text-xs font-mono font-bold text-teal-400">
          Composite: {Math.round(graph.compositeConfidence * 100)}%
        </span>
      </div>

      {/* TREE DIAGRAM WRAPPER */}
      <div className="flex flex-col gap-2 pt-1 text-xs">
        {/* ROOT TRANSACTION NODE */}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono font-bold text-white">
            <span className="text-emerald-400">⚡ Transaction Root ({graph.transactionId})</span>
            <span className="text-slate-500">↔</span>
            <span className="text-sky-400">Invoice Candidate ({graph.invoiceId || 'N/A'})</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            {graph.finalDecision}
          </span>
        </div>

        {/* TREE BRANCHES & NODES */}
        <div className="pl-4 border-l-2 border-slate-800 flex flex-col gap-2.5 my-1">
          {graph.rootNodes.map((node) => {
            const isExpanded = !!expandedNodes[node.nodeId];
            const isPass = node.result === 'PASS';
            const isPartial = node.result === 'PARTIAL';
            const isSkipped = node.result === 'SKIPPED';

            return (
              <div key={node.nodeId} className="flex flex-col gap-2 relative">
                {/* Branch Line Indicator */}
                <div className="absolute -left-4 top-4 w-3.5 h-0.5 bg-slate-800" />

                {/* Node Box */}
                <div
                  onClick={() => toggleNode(node.nodeId)}
                  className={cn(
                    'p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3',
                    isPass
                      ? 'bg-slate-950/80 border-emerald-500/30 hover:border-emerald-500/50'
                      : isPartial
                      ? 'bg-slate-950/80 border-amber-500/30 hover:border-amber-500/50'
                      : isSkipped
                      ? 'bg-slate-950/50 border-slate-800'
                      : 'bg-slate-950/80 border-rose-500/30 hover:border-rose-500/50'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <button type="button" className="text-slate-400 hover:text-white">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <span className="font-mono text-slate-500 font-bold text-xs">Step 0{node.stepNumber}</span>
                    <span className="font-semibold text-white">{node.title}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 hidden sm:inline-block">
                      {node.valueObserved}
                    </span>
                    <span
                      className={cn(
                        'text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase',
                        isPass
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : isPartial
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : isSkipped
                          ? 'bg-slate-800 text-slate-400 border-slate-700'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      )}
                    >
                      {node.result}
                    </span>
                  </div>
                </div>

                {/* EXPANDABLE DETAIL DRAWER */}
                {isExpanded && (
                  <div className="ml-6 p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs flex flex-col gap-1.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>Observed: <strong className="text-slate-200 font-mono">{node.valueObserved}</strong></span>
                      {node.thresholdRequired && (
                        <span>Threshold: <strong className="text-emerald-400 font-mono">{node.thresholdRequired}</strong></span>
                      )}
                    </div>
                    <p className="text-slate-300 leading-snug">{node.rationale}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
