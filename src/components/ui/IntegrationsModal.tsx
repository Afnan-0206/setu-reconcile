'use client';

import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { Check, Link2, X } from 'lucide-react';

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function IntegrationsModal({ isOpen, onClose }: IntegrationsModalProps) {
  const [connectedState, setConnectedState] = useState<Record<string, boolean>>({
    hdfc: true,
    icici: true,
    paytm: true,
    tally: true,
  });

  if (!isOpen) return null;

  const integrations = [
    { id: 'hdfc', name: 'HDFC Bank Corporate API', category: 'Bank Feed', status: connectedState.hdfc },
    { id: 'icici', name: 'ICICI CIB Direct Feed', category: 'Bank Feed', status: connectedState.icici },
    { id: 'sbi', name: 'SBI Corporate Banking', category: 'Bank Feed', status: connectedState.sbi },
    { id: 'paytm', name: 'Paytm Merchant Gateway', category: 'UPI Gateway', status: connectedState.paytm },
    { id: 'razorpay', name: 'Razorpay Autopay', category: 'Gateway', status: connectedState.razorpay },
    { id: 'tally', name: 'Tally Prime ERP Direct Sync', category: 'Accounting ERP', status: connectedState.tally },
    { id: 'zoho', name: 'Zoho Books API', category: 'Accounting ERP', status: connectedState.zoho },
    { id: 'quickbooks', name: 'QuickBooks Online', category: 'Accounting ERP', status: connectedState.quickbooks },
  ];

  const toggleConnection = (id: string) => {
    setConnectedState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card
        variant="gradient"
        className="w-full max-w-xl p-6 border-emerald-500/40 shadow-2xl shadow-emerald-950/50 flex flex-col gap-4 animate-in fade-in zoom-in duration-200"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                1-Click Bank & ERP API Connectors
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-bold border border-emerald-500/20">
                  SAAS CONNECTOR ENGINE
                </span>
              </h3>
              <p className="text-xs text-slate-400">Automated real-time bank statement & ERP ledger synchronization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-1 text-xs">
          {integrations.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
            >
              <div className="flex flex-col">
                <span className="font-bold text-white">{item.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">{item.category}</span>
              </div>

              <button
                type="button"
                onClick={() => toggleConnection(item.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono border transition-all flex items-center gap-1 ${
                  item.status
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {item.status ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" /> CONNECTED
                  </>
                ) : (
                  'CONNECT'
                )}
              </button>
            </div>
          ))}
        </div>

        <div className="pt-2 flex items-center justify-between border-t border-slate-800">
          <span className="text-xs text-slate-400">
            Active Feed Sync Rate: <strong className="text-emerald-400 font-mono">15-sec polling</strong>
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Integrations
          </Button>
        </div>
      </Card>
    </div>
  );
}
