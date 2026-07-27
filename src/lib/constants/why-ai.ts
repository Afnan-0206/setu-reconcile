export interface RuleVsAiPoint {
  challenge: string;
  ruleBasedFailure: string;
  setuAiSolution: string;
  iconName: string;
}

export const WHY_AI_POINTS: RuleVsAiPoint[] = [
  {
    challenge: 'Nicknames & Account Names',
    ruleBasedFailure:
      'Fails when UPI payer name ("Rahul Sharma") does not match invoice bill-to name ("M/s Sharma Traders").',
    setuAiSolution:
      'Jaro-Winkler + Semantic embedding maps legal entity aliases and personal names with high confidence.',
    iconName: 'UserCheck',
  },
  {
    challenge: 'Unstructured UPI VPAs & Notes',
    ruleBasedFailure:
      'Regex breaks when payment note contains handles like `rahul123@okicici` or raw bank UTR strings.',
    setuAiSolution:
      'Extracts embedded VPA patterns, strips bank gateway artifacts, and matches underlying entity.',
    iconName: 'QrCode',
  },
  {
    challenge: 'Partial Payments & Installments',
    ruleBasedFailure:
      'Strict equality (`amount == invoice.amount`) misses partial payments or split transfers across days.',
    setuAiSolution:
      'Detects partial balance settlements, links installment payments, and tracks cumulative open balance.',
    iconName: 'Layers',
  },
  {
    challenge: 'Multiple Open Invoices',
    ruleBasedFailure:
      'Uncertainty when a single vendor has 3 open invoices with similar amounts.',
    setuAiSolution:
      'Evaluates date sequence proximity, order numbers, and previous payment behavior patterns.',
    iconName: 'Files',
  },
  {
    challenge: 'Bank Settlement Offsets',
    ruleBasedFailure:
      'Exact date matching fails due to weekend settlements or bank processing delays.',
    setuAiSolution:
      'Dynamic proximity window (±3 days) with higher weight given to nearest business day.',
    iconName: 'CalendarClock',
  },
];
