/**
 * Setu API Contracts & Schema Definitions
 * Typed request and response payload structures for API routes and service boundaries.
 */

import {
  EvaluationReport,
  Ledger,
  ParseWarning,
  PipelineReport,
} from '../types/domain';

export type PipelineStageName =
  | 'Parser'
  | 'Normalizer'
  | 'Verifier'
  | 'Matcher'
  | 'Reviewer'
  | 'Explainability'
  | 'Ledger'
  | 'Evaluator';

export type PipelineStageStatus = 'success' | 'warning' | 'error';

export interface PipelineStageTrace {
  readonly stage: PipelineStageName;
  readonly durationMs: number;
  readonly status: PipelineStageStatus;
  readonly details?: string;
}

export interface PipelineExecutionSummary {
  readonly requestId: string;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly totalDurationMs: number;
  readonly stages: readonly PipelineStageTrace[];
}

export interface ApiMetricsSummary {
  readonly processingTimeMs: number;
  readonly transactionsParsed: number;
  readonly invoicesParsed: number;
  readonly matches: number;
  readonly partialMatches: number;
  readonly duplicates: number;
  readonly warningsCount: number;
  readonly averageConfidence: number;
  readonly highestConfidence: number;
  readonly lowestConfidence: number;
  readonly reviewRequiredCount: number;
}

export interface ReconciliationApiSuccessResponse {
  readonly success: true;
  readonly requestId: string;
  readonly execution: PipelineExecutionSummary;
  readonly metrics: ApiMetricsSummary;
  readonly pipelineReport: PipelineReport;
  readonly ledger: Ledger;
  readonly warnings: readonly ParseWarning[];
  readonly evaluationReport?: EvaluationReport;
}

export interface ReconciliationApiErrorResponse {
  readonly success: false;
  readonly requestId: string;
  readonly stage?: string;
  readonly reason?: string;
  readonly record?: number;
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly statusCode: number;
    readonly details?: Record<string, unknown>;
  };
}

export type ReconciliationApiResponse =
  | ReconciliationApiSuccessResponse
  | ReconciliationApiErrorResponse;
