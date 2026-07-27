export interface WorkflowStep {
  stepNumber: number;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  actionText: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Upload Statements',
    subtitle: 'Drag & drop UPI statement + Invoice list',
    description:
      'Upload raw PDF, CSV, or Excel files from your bank or payment gateway alongside your open sales invoices.',
    iconName: 'UploadCloud',
    actionText: 'Supports HDFC, ICICI, SBI, Paytm & CSVs',
  },
  {
    stepNumber: 2,
    title: 'Automated Analysis',
    subtitle: 'Data parsing & normalization',
    description:
      'The Parser and Normalizer agents standardize amounts, extract UTR reference numbers, and clean customer names.',
    iconName: 'SearchCode',
    actionText: 'Instant Field Extraction',
  },
  {
    stepNumber: 3,
    title: 'Multi-Tier Match',
    subtitle: 'Score calculation & rationale',
    description:
      'The Matcher engine evaluates UTRs, amount matches, name similarity scores, and date proximity to find matches.',
    iconName: 'GitMerge',
    actionText: 'Deterministic + AI Reasoning',
  },
  {
    stepNumber: 4,
    title: 'Audit & Review',
    subtitle: '1-click confirmation & export',
    description:
      'Review high-confidence matches with clear evidence bullet points and approve exceptions with 1-click simplicity.',
    iconName: 'CheckCircle2',
    actionText: 'Export Audit-Ready Ledger',
  },
];
