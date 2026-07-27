'use client';

import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsModal({ isOpen, onClose }: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Ctrl / ⌘ + D', description: 'Run Flawless One-Click Demo' },
    { key: 'Ctrl / ⌘ + U', description: 'Scroll & Focus Upload Workspace' },
    { key: 'Ctrl / ⌘ + E', description: 'Export Reconciled CSV Ledger' },
    { key: 'Esc', description: 'Close Drawer / Clear Selection' },
    { key: '?', description: 'Toggle Keyboard Shortcuts Overlay' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card
        variant="gradient"
        className="w-full max-w-md p-6 border-emerald-500/40 shadow-2xl shadow-emerald-950/50 flex flex-col gap-4 animate-in fade-in zoom-in duration-200"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Keyboard Shortcuts</h3>
              <p className="text-xs text-slate-400">Power user shortcuts for demo control</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Close shortcuts modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2 py-1">
          {shortcuts.map((s, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs"
            >
              <span className="text-slate-300 font-medium">{s.description}</span>
              <kbd className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-400 font-mono text-[11px] font-bold">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Got it (Esc)
          </Button>
        </div>
      </Card>
    </div>
  );
}
