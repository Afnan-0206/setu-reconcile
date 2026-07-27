import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SITE_CONFIG } from '@/lib/constants/site';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Setu | AI-Powered UPI Payment Reconciliation for Indian MSMEs',
  description:
    'Bridge Payments to Invoices. Setu automatically reconciles UPI bank statements with open invoices, explaining every decision with transparent AI reasoning.',
  keywords: [
    'UPI Reconciliation',
    'Indian MSME Payments',
    'AI Payment Matching',
    'Bank Statement Reconciliation',
    'HDFC UPI Match',
    'Paytm Business Reconciliation',
    'Invoice Matching AI',
  ],
  authors: [{ name: 'Setu Engineering Team' }],
  openGraph: {
    title: 'Setu - Bridge Payments to Invoices',
    description:
      'AI-powered UPI payment reconciliation platform for Indian MSMEs. Match statements with open invoices in under 60 seconds with transparent reasoning.',
    url: SITE_CONFIG.url,
    siteName: 'Setu Reconciliation',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Setu | AI-Powered UPI Payment Reconciliation',
    description: SITE_CONFIG.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500/30 selection:text-emerald-300`}
      >
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
