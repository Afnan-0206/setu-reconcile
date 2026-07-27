import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/errors';
import { generateRequestId } from '@/lib/parser/ingestion-validator';
import { processReconciliationRequest } from '@/services/reconciliation-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/reconcile
 * Main file upload & raw text paste reconciliation route handler.
 */
export async function POST(request: Request) {
  const requestId = generateRequestId();

  try {
    const responsePayload = await processReconciliationRequest(request);
    return NextResponse.json(responsePayload, { status: 200 });
  } catch (error) {
    const { statusCode, payload } = handleApiError(error, requestId);
    return NextResponse.json(payload, { status: statusCode });
  }
}
