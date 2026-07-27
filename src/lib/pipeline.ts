/**
 * Setu Reconciliation Pipeline Orchestrator
 * Pure, deterministic orchestrator chaining 8 pipeline stages sequentially:
 * Parser -> Normalizer -> Verifier -> Matcher -> Reviewer -> Explainability -> Ledger -> Evaluator
 * Stage logging and fail-safe execution context.
 */

import { evaluatePipelinePerformance } from './evaluator';
import { buildLedger } from './ledger';
import { logger } from './logger';
import { DEFAULT_SCORING_PROFILE, findMatches } from './matcher';
import { normalizeDataset } from './normalizer';
import { parseInvoices, parseTransactions } from './parser';
import { reviewAllCandidates } from './reviewer';
import {
  GroundTruthPair,
  Invoice,
  PipelineContext,
  PipelineLogEvent,
  PipelineReport,
  Transaction,
} from './types/domain';

import { verifyDataset } from './verifier';

export interface RawPipelineInput {
  readonly transactionContent: string;
  readonly invoiceContent: string;
  readonly groundTruth?: readonly GroundTruthPair[];
}

export interface DirectPipelineInput {
  readonly transactions: readonly Transaction[];
  readonly invoices: readonly Invoice[];
  readonly groundTruth?: readonly GroundTruthPair[];
}

export type PipelineInput = RawPipelineInput | DirectPipelineInput;

function isRawInput(input: PipelineInput): input is RawPipelineInput {
  return 'transactionContent' in input;
}

/**
 * Executes the complete Setu 8-Stage Reconciliation Pipeline.
 */
export function runReconciliationPipeline(
  input: PipelineInput,
  customContext?: Partial<PipelineContext>
): PipelineReport {
  const startTime = Date.now();
  const sessionId = customContext?.sessionId || `ses_${Date.now().toString(36)}`;
  const referenceDate = customContext?.referenceDate || new Date().toISOString().split('T')[0];
  const profile = customContext?.profile || DEFAULT_SCORING_PROFILE;

  logger.info(`[PIPELINE] Starting reconciliation session ${sessionId}`);

  const context: PipelineContext = {
    sessionId,
    referenceDate,
    profile,
    options: {
      enableFuzzyMatching: customContext?.options?.enableFuzzyMatching ?? true,
      allowPartialPayments: customContext?.options?.allowPartialPayments ?? true,
      autoApproveExactMatches: customContext?.options?.autoApproveExactMatches ?? true,
      enableSplitMatching: customContext?.options?.enableSplitMatching ?? true,
    },

  };

  const stageLogs: PipelineLogEvent[] = [];

  const addLog = (stage: string, level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS', message: string, durationMs?: number) => {
    stageLogs.push({
      timestamp: new Date().toISOString(),
      stage,
      level,
      message,
      durationMs,
    });
  };

  addLog('PIPELINE', 'INFO', `Starting 8-stage reconciliation pipeline session ${sessionId}`);


  // 1. Stage 1: PARSER
  addLog('PARSER', 'INFO', 'Executing multi-format transaction & invoice parsing');
  logger.info('[PARSER] Stage 1: Executing multi-format transaction & invoice parsing');
  let rawTransactions: readonly Transaction[] = [];
  let rawInvoices: readonly Invoice[] = [];
  const parseWarnings = [];

  if (isRawInput(input)) {
    const txParse = parseTransactions(input.transactionContent);
    const invParse = parseInvoices(input.invoiceContent);

    rawTransactions = txParse.data || [];
    rawInvoices = invParse.data || [];
    parseWarnings.push(...(txParse.warnings || []), ...(invParse.warnings || []));
  } else {
    rawTransactions = input.transactions || [];
    rawInvoices = input.invoices || [];
  }
  addLog('PARSER', 'INFO', `Parsed ${rawTransactions.length} transactions and ${rawInvoices.length} invoices`);

  // 2. Stage 2: NORMALIZER
  addLog('NORMALIZER', 'INFO', 'Normalizing business entities, amounts, and dates');
  logger.info('[NORMALIZER] Stage 2: Normalizing business entities, amounts, and dates');
  const { normalizedTransactions, normalizedInvoices } = normalizeDataset(
    rawTransactions,
    rawInvoices
  );

  // 3. Stage 3: VERIFIER
  addLog('VERIFIER', 'INFO', 'Verifying structural integrity and duplicate UTR flags');
  logger.info('[VERIFIER] Stage 3: Verifying structural integrity and duplicate flags');
  const validationResult = verifyDataset(
    normalizedTransactions,
    normalizedInvoices,
    context
  );

  // 4. Stage 4: MATCHER
  addLog('MATCHER', 'INFO', 'Computing multi-signal hybrid scoring matrix');
  logger.info('[MATCHER] Stage 4: Computing multi-signal hybrid scoring');
  const candidates = findMatches(
    normalizedTransactions,
    normalizedInvoices,
    context
  );

  // 5. Stage 5: REVIEWER
  addLog('REVIEWER', 'INFO', 'Assigning confidence tiers and manual review rationales');
  logger.info('[REVIEWER] Stage 5: Assigning confidence tiers and review rationales');
  const reconciliationResults = reviewAllCandidates(candidates, profile);

  // 6. Stage 6: EXPLAINABILITY & Stage 7: LEDGER BUILDER
  addLog('LEDGER', 'INFO', 'Generating decision tree graphs and compiling master audit ledger');
  logger.info('[EXPLAINABILITY & LEDGER] Stage 6 & 7: Generating decision tree graphs and compiling audit ledger');
  const ledger = buildLedger(
    reconciliationResults,
    normalizedTransactions,
    normalizedInvoices,
    profile
  );

  const endTime = Date.now();
  const executionTimeMs = Math.max(1, endTime - startTime);

  // 7. Stage 8: EVALUATOR (If ground-truth provided)
  let evaluationReport;
  if (input.groundTruth) {
    addLog('EVALUATOR', 'INFO', 'Evaluating precision & recall metrics against ground truth');
    logger.info('[EVALUATOR] Stage 8: Evaluating precision & recall metrics against ground truth');
    evaluationReport = evaluatePipelinePerformance(ledger, input.groundTruth, profile, executionTimeMs);
  }

  addLog('PIPELINE', 'INFO', `Completed 8-stage pipeline execution in ${executionTimeMs}ms`);
  logger.info(`[PIPELINE] Completed 8-stage pipeline execution for session ${sessionId} in ${executionTimeMs}ms`);

  return {
    sessionId,
    executedAt: new Date().toISOString(),
    executionTimeMs,
    context,
    parseWarnings,
    validationIssues: validationResult.issues,
    reconciliationResults,
    ledger,
    logs: stageLogs,
    evaluationReport,
  };
}

