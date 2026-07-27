/**
 * Setu Domain Types & Data Models
 * Strict, immutable domain structures for Indian UPI payment reconciliation.
 */

// --- ENUMS & LITERAL TYPES ---

export type ConfidenceTier = 'EXACT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'UNMATCHED';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ReviewRecommendation =
  | 'AUTO_APPROVE'
  | 'RECOMMEND_APPROVE'
  | 'MANUAL_REVIEW'
  | 'REJECT';

export type MatchCategory = 'EXACT' | 'PARTIAL' | 'SPLIT_ONE_TO_MANY' | 'SPLIT_MANY_TO_ONE' | 'FUZZY' | 'DUPLICATE' | 'NONE';

export type InvoiceStatus = 'OPEN' | 'PAID' | 'PARTIAL';

export type IssueSeverity = 'ERROR' | 'WARNING' | 'INFO';

export type DecisionNodeResult = 'PASS' | 'FAIL' | 'PARTIAL' | 'SKIPPED';

export type ReviewQueueReasonCode =
  | 'AMOUNT_MISMATCH'
  | 'NAME_AMBIGUITY'
  | 'DATE_OUTSIDE_THRESHOLD'
  | 'MISSING_UTR'
  | 'DUPLICATE_INVOICE'
  | 'DUPLICATE_UTR'
  | 'PARTIAL_PAYMENT'
  | 'SPLIT_MATCH_REQUIRES_APPROVAL';

// --- CONFIGURATION & PROFILES ---

export interface ScoringWeights {
  readonly nameWeight: number; // Default 0.25
  readonly amountWeight: number; // Default 0.40
  readonly dateWeight: number; // Default 0.10
  readonly utrWeight: number; // Default 0.20
  readonly narrationWeight: number; // Default 0.05
}

export interface NameSignalWeights {
  readonly tokenSimilarityWeight: number; // Default 0.40
  readonly jaroWinklerWeight: number; // Default 0.30
  readonly levenshteinWeight: number; // Default 0.20
  readonly exactPrefixWeight: number; // Default 0.10
}

export interface ScoringProfile {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly weights: ScoringWeights;
  readonly nameSignalWeights: NameSignalWeights;
  readonly autoApproveThreshold: number; // e.g. 0.85
  readonly recommendApproveThreshold: number; // e.g. 0.70
  readonly manualReviewThreshold: number; // e.g. 0.55
  readonly dateProximityMaxDays: number; // e.g. 14 days
  readonly amountTolerancePercentage: number; // e.g. 1.0%
  readonly fraudSensitivity: 'LOW' | 'MEDIUM' | 'HIGH' | 'STRICT';
  readonly enableLlmFallback: boolean;
}

// --- INGESTED RAW ENTITIES ---

export interface Transaction {
  readonly id: string;
  readonly date: string; // Format: YYYY-MM-DD or raw string
  readonly amount: number; // In INR
  readonly payerName: string;
  readonly vpa?: string;
  readonly utr?: string;
  readonly rawNarration: string;
  readonly bankName?: string;
  readonly sourceFormat?: 'CSV' | 'TEXT' | 'CLIPBOARD' | 'PDF';
}

export interface Invoice {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly date: string; // Format: YYYY-MM-DD
  readonly amount: number; // In INR
  readonly customerName: string;
  readonly status: InvoiceStatus;
  readonly description?: string;
  readonly dueDate?: string;
  readonly vpa?: string;
  readonly customerPhone?: string;
}

// --- NORMALIZED ENTITIES ---

export interface NormalizedTransaction {
  readonly id: string;
  readonly rawId: string;
  readonly isoDate: string; // Standard YYYY-MM-DD
  readonly amount: number;
  readonly cleanPayerName: string;
  readonly nameTokens: readonly string[];
  readonly extractedVpa?: string;
  readonly extractedUtr?: string;
  readonly phoneFragment?: string;
  readonly normalizedNarration: string;
  readonly isCredit: boolean;
}

export interface NormalizedInvoice {
  readonly id: string;
  readonly rawId: string;
  readonly invoiceNumber: string;
  readonly cleanInvoiceNumber: string;
  readonly isoDate: string; // Standard YYYY-MM-DD
  readonly dueDate?: string;
  readonly amount: number;
  readonly cleanCustomerName: string;
  readonly nameTokens: readonly string[];
  readonly extractedVpa?: string;
  readonly phoneFragment?: string;
  readonly normalizedDescription: string;
  readonly status: InvoiceStatus;
}

// --- SCORING & MATCHING RESULTS ---

export interface NameSignalBreakdown {
  readonly tokenSimilarityScore: number;
  readonly jaroWinklerScore: number;
  readonly levenshteinScore: number;
  readonly exactPrefixScore: number;
  readonly compositeNameScore: number;
}

export interface ConfidenceBreakdown {
  readonly nameScore: number;
  readonly amountScore: number;
  readonly dateScore: number;
  readonly utrScore: number;
  readonly narrationScore: number;
  readonly totalScore: number;
  readonly nameSignalBreakdown: NameSignalBreakdown;
  readonly isPartialAmount: boolean;
  readonly partialRatio?: number;
  readonly daysDifference: number;
}

export interface CandidateInvoiceOption {
  readonly invoice: NormalizedInvoice;
  readonly score: number;
  readonly confidenceTier: ConfidenceTier;
  readonly isMatch: boolean;
  readonly rejectionReason?: string;
}

export interface TransactionCandidateMatrix {
  readonly transaction: NormalizedTransaction;
  readonly topCandidates: readonly CandidateInvoiceOption[];
  readonly bestCandidate?: CandidateInvoiceOption;
}

export interface CandidateMatch {
  readonly candidateId: string;
  readonly transaction: NormalizedTransaction;
  readonly invoice: NormalizedInvoice;
  readonly score: number;
  readonly breakdown: ConfidenceBreakdown;
  readonly matchCategory: MatchCategory;
  readonly isDuplicateCandidate: boolean;
}

// --- ONE-TO-MANY & MANY-TO-ONE SPLIT MATCHES ---

export interface OneToManySplitEntry {
  readonly entryId: string;
  readonly transaction: NormalizedTransaction;
  readonly matchedInvoices: readonly NormalizedInvoice[];
  readonly totalInvoiceAmount: number;
  readonly transactionAmount: number;
  readonly confidenceScore: number;
  readonly explanation: string;
}

export interface ManyToOneSplitEntry {
  readonly entryId: string;
  readonly transactions: readonly NormalizedTransaction[];
  readonly matchedInvoice: NormalizedInvoice;
  readonly totalTransactionAmount: number;
  readonly invoiceAmount: number;
  readonly confidenceScore: number;
  readonly explanation: string;
}

// --- LLM FALLBACK REASONING ---

export interface LlmReasoningResult {
  readonly candidateId: string;
  readonly payerName: string;
  readonly customerName: string;
  readonly isMatchLikely: boolean;
  readonly semanticReasoning: string;
  readonly suggestedConfidenceScore: number;
}

// --- VERIFICATION & AUDIT ---

export interface ValidationIssue {
  readonly id: string;
  readonly severity: IssueSeverity;
  readonly code: string;
  readonly entityType: 'TRANSACTION' | 'INVOICE' | 'PAIR';
  readonly entityId: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}

export interface ValidationResult {
  readonly isValid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly errorCount: number;
  readonly warningCount: number;
}

// --- REVIEW & STRUCTURED REASONING ---

export interface MatchSignal {
  readonly signalName: string;
  readonly score: number;
  readonly weight: number;
  readonly weightedContribution: number;
  readonly description: string;
}

export interface MatchReason {
  readonly code: string;
  readonly title: string;
  readonly description: string;
  readonly isPositive: boolean;
  readonly impactScore: number;
}

export interface ReviewItem {
  readonly reviewId: string;
  readonly candidate: CandidateMatch;
  readonly reasonCode: ReviewQueueReasonCode;
  readonly reasonTitle: string;
  readonly reasonDescription: string;
  readonly suggestedAction: ReviewRecommendation;
}

export interface ReconciliationResult {
  readonly resultId: string;
  readonly candidate: CandidateMatch;
  readonly confidenceScore: number;
  readonly confidenceTier: ConfidenceTier;
  readonly riskLevel: RiskLevel;
  readonly recommendation: ReviewRecommendation;
  readonly signals: readonly MatchSignal[];
  readonly reasons: readonly MatchReason[];
  readonly humanReadableExplanation: readonly string[];
  readonly needsManualReview: boolean;
  readonly reviewItem?: ReviewItem;
  readonly llmReasoning?: LlmReasoningResult;
}

// --- EXPLAINABILITY DECISION TREE ---

export interface DecisionTreeNode {
  readonly nodeId: string;
  readonly title: string;
  readonly stepNumber: number;
  readonly result: DecisionNodeResult;
  readonly valueObserved: string;
  readonly thresholdRequired?: string;
  readonly rationale: string;
  readonly subNodes?: readonly DecisionTreeNode[];
}

export interface ExplainabilityGraph {
  readonly graphId: string;
  readonly transactionId: string;
  readonly invoiceId?: string;
  readonly rootNodes: readonly DecisionTreeNode[];
  readonly finalDecision: ReviewRecommendation;
  readonly compositeConfidence: number;
  readonly summaryParagraph: string;
}

// --- LEDGER BUILDER ---

export interface ReconciledEntry {
  readonly entryId: string;
  readonly transaction: NormalizedTransaction;
  readonly invoice: NormalizedInvoice;
  readonly confidenceScore: number;
  readonly confidenceTier: ConfidenceTier;
  readonly result: ReconciliationResult;
  readonly explainabilityGraph: ExplainabilityGraph;
}

export interface PartialPaymentEntry {
  readonly entryId: string;
  readonly transaction: NormalizedTransaction;
  readonly invoice: NormalizedInvoice;
  readonly paidAmount: number;
  readonly invoiceTotal: number;
  readonly remainingBalance: number;
  readonly confidenceScore: number;
  readonly result: ReconciliationResult;
}

export interface DuplicateFlag {
  readonly flagId: string;
  readonly primaryTransactionId: string;
  readonly duplicateTransactionId: string;
  readonly invoiceId?: string;
  readonly reason: string;
  readonly utr: string;
}

export interface LedgerSummary {
  readonly totalTransactionsCount: number;
  readonly totalInvoicesCount: number;
  readonly matchedCount: number;
  readonly partialCount: number;
  readonly splitOneToManyCount: number;
  readonly splitManyToOneCount: number;
  readonly unmatchedTransactionsCount: number;
  readonly unmatchedInvoicesCount: number;
  readonly duplicateFlagsCount: number;
  readonly totalTransactionValue: number;
  readonly totalInvoiceValue: number;
  readonly totalReconciledValue: number;
  readonly totalOpenBalance: number;
  readonly overallMatchRatePercentage: number;
  readonly averageConfidenceScore: number;
  readonly manualReviewQueueCount: number;
}

export interface Ledger {
  readonly ledgerId: string;
  readonly createdAt: string;
  readonly summary: LedgerSummary;
  readonly matched: readonly ReconciledEntry[];
  readonly partial: readonly PartialPaymentEntry[];
  readonly splitOneToMany: readonly OneToManySplitEntry[];
  readonly splitManyToOne: readonly ManyToOneSplitEntry[];
  readonly unmatchedTransactions: readonly NormalizedTransaction[];
  readonly unmatchedInvoices: readonly NormalizedInvoice[];
  readonly flaggedDuplicates: readonly DuplicateFlag[];
  readonly reviewQueue: readonly ReviewItem[];
  readonly candidateMatrices: readonly TransactionCandidateMatrix[];
}

// --- EVALUATION METRICS ---

export interface GroundTruthPair {
  readonly transactionId: string;
  readonly expectedInvoiceId?: string; // undefined if unmatched
  readonly isPartial?: boolean;
}

export interface EvaluationMetric {
  readonly totalEvaluated: number;
  readonly truePositives: number;
  readonly falsePositives: number;
  readonly trueNegatives: number;
  readonly falseNegatives: number;
  readonly precision: number;
  readonly recall: number;
  readonly f1Score: number;
  readonly accuracy: number;
  readonly averageConfidence: number;
  readonly executionTimeMs: number;
}

export interface EvaluationReport {
  readonly reportId: string;
  readonly timestamp: string;
  readonly profileUsed: ScoringProfile;
  readonly metrics: EvaluationMetric;
  readonly mismatches: readonly {
    readonly transactionId: string;
    readonly expectedInvoiceId?: string;
    readonly actualInvoiceId?: string;
    readonly confidenceScore: number;
    readonly reason: string;
  }[];
}

// --- PIPELINE LOG STREAMING ---

export interface PipelineLogEvent {
  readonly timestamp: string;
  readonly stage: string;
  readonly message: string;
  readonly level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  readonly durationMs?: number;
}

// --- PIPELINE & PARSER CONTEXT ---

export interface ParseWarning {
  readonly line: number;
  readonly rawContent: string;
  readonly reason: string;
}

export interface ParseResult<T> {
  readonly data: readonly T[];
  readonly warnings: readonly ParseWarning[];
  readonly totalParsed: number;
}

export interface PipelineContext {
  readonly sessionId: string;
  readonly referenceDate: string; // Format YYYY-MM-DD
  readonly profile: ScoringProfile;
  readonly options: {
    readonly enableFuzzyMatching: boolean;
    readonly allowPartialPayments: boolean;
    readonly enableSplitMatching: boolean;
    readonly autoApproveExactMatches: boolean;
  };
}

export interface PipelineReport {
  readonly sessionId: string;
  readonly executedAt: string;
  readonly executionTimeMs: number;
  readonly context: PipelineContext;
  readonly parseWarnings: readonly ParseWarning[];
  readonly validationIssues: readonly ValidationIssue[];
  readonly reconciliationResults: readonly ReconciliationResult[];
  readonly ledger: Ledger;
  readonly logs: readonly PipelineLogEvent[];
  readonly evaluationReport?: EvaluationReport;
}

