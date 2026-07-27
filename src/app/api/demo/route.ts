import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/errors';
import { generateRequestId } from '@/lib/parser/ingestion-validator';
import { processDemoReconciliationRequest } from '@/services/reconciliation-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST & GET /api/demo
 * 100% Fail-Proof Instant Demo Reconciliation Route Handler.
 * Runs the pipeline against bundled ground-truth benchmark datasets.
 */
export async function POST() {
  const requestId = generateRequestId();

  try {
    const responsePayload = await processDemoReconciliationRequest(requestId);
    return NextResponse.json(responsePayload, { status: 200 });
  } catch (error) {
    const { statusCode, payload } = handleApiError(error, requestId);
    return NextResponse.json(payload, { status: statusCode });
  }
}

export async function GET() {
  return POST();
}
