import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    status: 'HEALTHY',
    service: 'Setu Reconcile AI Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    pipelineStatus: 'OPERATIONAL',
    supportedFormats: ['CSV', 'TXT', 'SMS', 'CLIPBOARD', 'JSON'],
    engineVersion: '8-Stage Hybrid AI Deterministic Pipeline',
  }, { status: 200 });
}
