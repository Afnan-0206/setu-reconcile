export interface ValueProp {
  title: string;
  description: string;
  highlight: string;
  iconName: string;
}

export const WHY_SETU_POINTS: ValueProp[] = [
  {
    title: 'Built for Indian MSMEs',
    description:
      'Engineered specifically for Indian payment workflows, UPI VPAs, HDFC/ICICI/SBI bank layouts, and Rupee currency formats.',
    highlight: '100% UPI Ready',
    iconName: 'Building2',
  },
  {
    title: 'Transparent Reasoning',
    description:
      'No black-box decisions. Every match comes with clear evidence explaining why the amount, name, and dates correspond.',
    highlight: 'Explainable AI',
    iconName: 'Eye',
  },
  {
    title: 'Zero Login Required',
    description:
      'Start reconciling instantly without cumbersome sign-ups, account setups, or password friction.',
    highlight: 'Instant Access',
    iconName: 'Zap',
  },
  {
    title: 'Privacy-First Architecture',
    description:
      'Your statements and financial records are processed in ephemeral session memory. Zero data retention.',
    highlight: 'Ephemeral Data',
    iconName: 'Lock',
  },
  {
    title: 'Reconcile in Under 60 Seconds',
    description:
      'Upload hundreds of transactions and receive an audit-ready reconciliation report in under a minute.',
    highlight: '< 60s Execution',
    iconName: 'Timer',
  },
];
