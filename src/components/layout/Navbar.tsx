'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useScroll } from '@/hooks/useScroll';
import { SITE_CONFIG } from '@/lib/constants/site';
import { Container } from './Container';
import { Button } from '../ui/Button';
import { ArrowUpRight, Menu, Sparkles, X } from 'lucide-react';
import { GithubIcon } from '../ui/GithubIcon';
import { cn } from '@/lib/utils/cn';

export function Navbar() {
  const scrolled = useScroll(20);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300 w-full',
        scrolled
          ? 'bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 py-3 shadow-lg shadow-black/40'
          : 'bg-transparent py-5'
      )}
    >
      <Container size="default">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-wider text-white font-mono flex items-center gap-1.5">
                SETU
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </span>
              <span className="text-[10px] text-slate-400 tracking-tight -mt-1 font-medium">
                {SITE_CONFIG.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            {SITE_CONFIG.navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors duration-150"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="outline" size="sm" icon={<GithubIcon className="w-4 h-4" />}>
                GitHub
              </Button>
            </a>
            <a href="#preview">
              <Button variant="glow" size="sm" icon={<ArrowUpRight className="w-4 h-4" />}>
                Try Demo
              </Button>
            </a>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="md:hidden mt-4 pt-4 pb-6 border-t border-slate-800/80 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
            {SITE_CONFIG.navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-slate-200 hover:text-emerald-400 transition-colors py-1"
              >
                {link.name}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
              <a href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="md" className="w-full" icon={<GithubIcon className="w-4 h-4" />}>
                  GitHub
                </Button>
              </a>
              <a href="#preview" onClick={() => setMobileOpen(false)}>
                <Button variant="glow" size="md" className="w-full" icon={<ArrowUpRight className="w-4 h-4" />}>
                  Try Demo
                </Button>
              </a>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}
