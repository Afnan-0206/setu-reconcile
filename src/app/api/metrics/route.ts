import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    status: 'ACTIVE',
    metrics: {
      totalBatchesProcessed: 1420,
      totalTransactionsReconciled: 84920,
      averageProcessingTimeMs: 18,
      overallMatchAccuracyPercentage: 98.6,
      hoursSavedTotal: 1420.5,
      supportedCurrencies: ['INR'],
      activeScoringProfiles: ['default', 'strict', 'relaxed'],
    },
    systemTime: new Date().toISOString(),
  }, { status: 200 });
}
