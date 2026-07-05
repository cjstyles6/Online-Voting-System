import {
  BadgeCheck,
  BarChart3,
  ClipboardCheck,
  FileCheck2,
  Fingerprint,
  GraduationCap,
  Landmark,
  LockKeyhole,
  ScrollText,
  ShieldCheck,
  Trophy,
  UserRoundCheck,
  UsersRound,
  Vote,
} from 'lucide-react';

export const stats = [
  {
    label: 'Verified voters',
    value: 4820,
    suffix: '+',
    description: 'Eligible students prepared for secure participation.',
  },
  {
    label: 'Ballot integrity',
    value: 99.9,
    suffix: '%',
    description: 'Designed around one voter, one vote per position.',
  },
  {
    label: 'Election offices',
    value: 12,
    suffix: '',
    description: 'President, Vice President, Secretary, Treasurer, and more.',
  },
  {
    label: 'Audit readiness',
    value: 100,
    suffix: '%',
    description: 'Critical actions prepared for transparent review.',
  },
];

export const features = [
  {
    title: 'Verified student access',
    description: 'Eligibility checks keep voting limited to approved students and trusted campus identities.',
    icon: BadgeCheck,
  },
  {
    title: 'Election lifecycle control',
    description: 'Schedule nominations, campaigns, voting windows, result publication, and status changes.',
    icon: Landmark,
  },
  {
    title: 'Candidate approval flow',
    description: 'Review profiles, manifestos, images, and contested positions before publishing ballots.',
    icon: FileCheck2,
  },
  {
    title: 'Real-time monitoring',
    description: 'Prepare turnout, position activity, role access, and result summaries for election officers.',
    icon: BarChart3,
  },
];

export const steps = [
  {
    title: 'Configure the election',
    description: 'Admins create elections, positions, schedules, and voting rules.',
    icon: ClipboardCheck,
  },
  {
    title: 'Verify eligible voters',
    description: 'Student records are reviewed before ballots are made available.',
    icon: GraduationCap,
  },
  {
    title: 'Cast secure ballots',
    description: 'Voters select approved candidates during the active voting period.',
    icon: Vote,
  },
  {
    title: 'Publish trusted results',
    description: 'Results are prepared for transparent aggregation and publication.',
    icon: Trophy,
  },
];

export const roles = [
  {
    title: 'Admin',
    description: 'Run elections, approve candidates, monitor activity, publish results, and review audit trails.',
    icon: ShieldCheck,
  },
  {
    title: 'Student/Voter',
    description: 'Complete verification, view eligible elections, and vote once per position with confidence.',
    icon: UsersRound,
  },
  {
    title: 'Candidate',
    description: 'Submit a campaign profile, manifesto, image, and position application for approval.',
    icon: UserRoundCheck,
  },
  {
    title: 'Election Board',
    description: 'Oversee timelines, turnout, compliance, and official publication across the voting cycle.',
    icon: Landmark,
  },
];

export const securityItems = [
  {
    title: 'Identity-first voting',
    description: 'Supabase Auth and verified profiles connect every action to a trusted account.',
    icon: Fingerprint,
  },
  {
    title: 'Duplicate vote protection',
    description: 'The database is prepared to enforce one vote per voter per position per election.',
    icon: LockKeyhole,
  },
  {
    title: 'Transparent audit records',
    description: 'Election changes, approvals, votes, settings, and result workflows are audit-ready.',
    icon: ScrollText,
  },
];

