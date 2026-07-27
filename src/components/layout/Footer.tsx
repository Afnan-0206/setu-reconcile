import React from 'react';
import { Container } from './Container';
import { SITE_CONFIG } from '@/lib/constants/site';
import { Sparkles } from 'lucide-react';
import { GithubIcon } from '../ui/GithubIcon';

export function Footer() {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-800/80 pt-16 pb-12">
      <Container size="default">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800/60">
          {/* Brand Info */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 shadow-md">
                <Sparkles className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span className="text-xl font-bold tracking-wider text-white font-mono">SETU</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {SITE_CONFIG.description}
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                Next.js 15
              </span>
              <span className="text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                TypeScript
              </span>
              <span className="text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                Tailwind CSS
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Platform</h4>
            <ul className="flex flex-col gap-2 text-sm text-slate-400">
              <li>
                <a href="#preview" className="hover:text-emerald-400 transition-colors">
                  Reconciliation Demo
                </a>
              </li>
              <li>
                <a href="#pipeline" className="hover:text-emerald-400 transition-colors">
                  Agent Pipeline
                </a>
              </li>
              <li>
                <a href="#why-ai" className="hover:text-emerald-400 transition-colors">
                  Why AI Engine
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          {/* Resources & Docs */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Documentation</h4>
            <ul className="flex flex-col gap-2 text-sm text-slate-400">
              <li>
                <a href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <GithubIcon className="w-3.5 h-3.5" /> GitHub Repository
                </a>
              </li>
              <li>
                <span className="text-slate-500">PRD & System Architecture</span>
              </li>
              <li>
                <span className="text-slate-500">Multi-Tier Matching Spec</span>
              </li>
              <li>
                <span className="text-slate-500">API Contract</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Setu. Built for Indian MSMEs with precision engineering.</p>
          <p className="flex items-center gap-1">
            <span>Bridge Payments to Invoices</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 ml-1" />
          </p>
        </div>
      </Container>
    </footer>
  );
}
