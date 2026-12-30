import React from 'react';
import { Container } from '../layout/Container';
import { ReconciliationPreviewCard } from './ReconciliationPreviewCard';
import { SITE_CONFIG } from '@/lib/constants/site';
import { ArrowRight, FileText, ListChecks, Upload } from 'lucide-react';
import { GithubIcon } from './GithubIcon';

export function Hero() {
  return (
    <section className="bg-[#f5f4ed] text-[#24332a] border-b border-[#d8dfd2] pt-12 pb-12 sm:pt-20 sm:pb-16" aria-labelledby="setu-heading">
      <Container size="default">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-center mb-10 sm:mb-14">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-[#386749]">Setu · Payment reconciliation</p>
            <h1 id="setu-heading" className="mt-4 text-4xl sm:text-5xl lg:text-6xl leading-[1.07] tracking-tight font-bold max-w-3xl">
              Know which payment belongs to which invoice.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-[#526454] max-w-2xl">
              Upload UPI payment records and your invoice list. Setu suggests matches, explains the evidence behind them, and flags records that need a human review.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <a href="#upload" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold bg-[#205c3e] text-white hover:bg-[#164730] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#205c3e]">
                Start reconciliation <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </a>
              <a href="#preview" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold bg-white text-[#205c3e] border border-[#aab9a7] hover:bg-[#e8efe5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#205c3e]">
                Explore an example
              </a>
            </div>
            <p className="mt-4 text-sm text-[#526454]">Prototype · Uses uploaded or demo records, not a direct bank connection.</p>
          </div>
          <aside className="border border-[#d0d8cb] bg-white rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">How it works</h2>
            <ol className="grid gap-4">
              {[
                { icon: Upload, title: 'Add records', detail: 'Upload CSV files or paste payment and invoice text.' },
                { icon: FileText, title: 'Compare matches', detail: 'Inspect candidate amounts, names, dates and references.' },
                { icon: ListChecks, title: 'Review and export', detail: 'Check unmatched records and review recommendations.' },
              ].map(({ icon: Icon, title, detail }, index) => (
                <li className="flex gap-3 items-start" key={title}>
                  <div className="shrink-0 rounded-lg bg-[#e4eee1] text-[#205c3e] w-10 h-10 flex items-center justify-center"><Icon className="w-5 h-5" aria-hidden="true" /></div>
                  <div><p className="font-semibold">{index + 1}. {title}</p><p className="text-sm text-[#526454] mt-1">{detail}</p></div>
                </li>
              ))}
            </ol>
            <a href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex gap-2 items-center text-sm font-semibold text-[#205c3e] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#205c3e]">
              <GithubIcon className="w-4 h-4" /> View the source
            </a>
          </aside>
        </div>
        <div id="preview" className="scroll-mt-24"><ReconciliationPreviewCard /></div>
      </Container>
    </section>
  );
}
