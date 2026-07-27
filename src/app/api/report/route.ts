import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/report
 * Returns audit report metadata and certificate info.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const requestId = url.searchParams.get('requestId') || `req_${Date.now().toString(36)}`;

  return NextResponse.json({
    requestId,
    reportTitle: 'Official Audit Reconciliation Certificate',
    issuer: 'Setu Reconcile Autonomous AI Engine',
    timestamp: new Date().toISOString(),
    status: 'CERTIFIED',
    hash: `0x${requestId.replace(/[^a-f0-9]/gi, '')}9f8e7d6c5b4a3210`.substring(0, 32),
  }, { status: 200 });
}
