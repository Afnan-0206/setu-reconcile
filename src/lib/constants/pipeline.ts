export interface PipelineStageConfig {
  id: string;
  stageNumber: number;
  name: string;
  role: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  iconName: string;
  badgeText: string;
  keyOutputs: string[];
}

export const PIPELINE_STAGES: PipelineStageConfig[] = [
  {
    id: 'parser',
    stageNumber: 1,
    name: 'Parser Agent',
    role: 'Multi-Format Statement Ingestion',
    description:
      'Extracts raw, tabular transaction data from PDFs, CSVs, and Excel files provided by HDFC, ICICI, SBI, Paytm, and Google Pay Business.',
    inputFormat: 'PDF / CSV / XLS Statements & Invoices',
    outputFormat: 'Structured JSON Arrays',
    iconName: 'FileSearch',
    badgeText: 'Multi-Format Ingest',
    keyOutputs: [
      'Extracts UTR/RRN reference strings',
      'Handles multi-page bank PDF layouts',
      'Filters noise (bank fees, cash withdrawals)',
    ],
  },
  {
    id: 'normalizer',
    stageNumber: 2,
    name: 'Normalizer Agent',
    role: 'Field Standardization & Data Cleansing',
    description:
      'Standardizes Indian monetary formats, standardizes dates (DD/MM/YYYY vs ISO), sanitizes customer names, and strips bank transaction prefixes.',
    inputFormat: 'Unfiltered Row Objects',
    outputFormat: 'Normalized Transaction & Invoice Entities',
    iconName: 'Sparkles',
    badgeText: 'Data Sanitization',
    keyOutputs: [
      'Cleans honorifics (M/s, Shree, M/S)',
      'Extracts raw VPA handles (user@okaxis)',
      'Normalizes timestamps & currency units',
    ],
  },
  {
    id: 'matcher',
    stageNumber: 3,
    name: 'Matcher Agent',
    role: 'Multi-Tier Score Matching Engine',
    description:
      'Calculates candidate pair scores (0-100%) using exact UTR matching, heuristic rule criteria, Jaro-Winkler string similarity, and LLM semantic fallbacks.',
    inputFormat: 'Normalized Record Pools',
    outputFormat: 'Scored Candidate Pairs',
    iconName: 'Cpu',
    badgeText: 'Multi-Tier Logic',
    keyOutputs: [
      'Tier 1: 100% UTR Exact Match',
      'Tier 2: Amount + Proximity Date Match',
      'Tier 3: Fuzzy Name & VPA Similarity',
    ],
  },
  {
    id: 'verifier',
    stageNumber: 4,
    name: 'Verifier Agent',
    role: 'Transparent Rationale & Confidence Engine',
    description:
      'Evaluates candidate pairs, assigns human-readable confidence tiers (EXACT, HIGH, MEDIUM, LOW), and produces bulleted rationale proof.',
    inputFormat: 'Candidate Pairs + Scores',
    outputFormat: 'Explainable Match Records',
    iconName: 'ShieldCheck',
    badgeText: 'Explainable AI',
    keyOutputs: [
      'Bulleted evidence criteria strings',
      'Flags low-confidence (<70%) items',
      'Suggests top 3 candidate alternatives',
    ],
  },
  {
    id: 'ledger',
    stageNumber: 5,
    name: 'Ledger Generator',
    role: 'Audit-Ready Statement Compiler',
    description:
      'Compiles verified match data into interactive, audit-ready reconciliation ledgers with instant filterable views and export options.',
    inputFormat: 'Verified Match Records',
    outputFormat: 'Interactive Reconciliation Ledger',
    iconName: 'Table',
    badgeText: 'Audit Ready',
    keyOutputs: [
      'Categorized totals & match counts',
      '1-click manual match approval',
      'Exportable CSV / Excel statement',
    ],
  },
];
