import {
  BadgeCheck,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  FileText,
  Fingerprint,
  LockKeyhole,
  Megaphone,
  MonitorCheck,
  ScrollText,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UsersRound,
  Vote,
} from 'lucide-react';

export const timelineSteps = [
  {
    title: 'Student Registration',
    description: 'Students create an account with verified academic details and a valid matric number.',
    icon: UserPlus,
  },
  {
    title: 'Account Verification',
    description: 'The election team verifies student records before voting access is granted.',
    icon: BadgeCheck,
  },
  {
    title: 'Candidate Application',
    description: 'Eligible students apply for positions and submit campaign information.',
    icon: FileText,
  },
  {
    title: 'Candidate Approval',
    description: 'Admins review applications, images, and manifestos before candidates appear on ballots.',
    icon: FileCheck2,
  },
  {
    title: 'Election Activation',
    description: 'Voting opens according to the approved election schedule and configured rules.',
    icon: CalendarClock,
  },
  {
    title: 'Voting Process',
    description: 'Verified students cast one secure vote per position during the active voting period.',
    icon: Vote,
  },
  {
    title: 'Result Publication',
    description: 'Results are counted, reviewed, and published transparently after voting closes.',
    icon: BarChart3,
  },
];

export const studentGuideItems = [
  {
    title: 'Login with matric number',
    description: 'Students sign in using their matric number and password.',
    icon: Fingerprint,
  },
  {
    title: 'Review candidates',
    description: 'Browse candidates by position and compare approved campaign details.',
    icon: UsersRound,
  },
  {
    title: 'Read manifestos',
    description: 'Open candidate statements before making a final choice.',
    icon: ScrollText,
  },
  {
    title: 'Cast and confirm vote',
    description: 'Submit one vote per position and receive confirmation when voting is complete.',
    icon: CheckCircle2,
  },
];

export const candidateGuideItems = [
  {
    title: 'Apply for a position',
    description: 'Eligible students choose the office they want to contest.',
    icon: ClipboardCheck,
  },
  {
    title: 'Upload campaign profile',
    description: 'Add manifesto, image, slogan, and campaign links.',
    icon: Megaphone,
  },
  {
    title: 'Await admin approval',
    description: 'Election officers review the application before publishing it.',
    icon: UserCheck,
  },
  {
    title: 'Become visible to voters',
    description: 'Approved candidates appear on the official digital ballot.',
    icon: Eye,
  },
];

export const adminGuideItems = [
  {
    title: 'Create elections',
    description: 'Set up election title, positions, schedule, rules, and voting period.',
    icon: CalendarClock,
  },
  {
    title: 'Approve candidates',
    description: 'Review applications and publish only verified candidates.',
    icon: FileCheck2,
  },
  {
    title: 'Monitor activity',
    description: 'Track voting windows, turnout signals, and administrative events.',
    icon: MonitorCheck,
  },
  {
    title: 'Publish results',
    description: 'Release transparent election results after the approved review workflow.',
    icon: BarChart3,
  },
];

export const securityItems = [
  {
    title: 'Verified student accounts',
    description: 'Only verified student profiles should receive voting access.',
    icon: BadgeCheck,
  },
  {
    title: 'One-student-one-vote',
    description: 'The database design prevents duplicate votes per position.',
    icon: LockKeyhole,
  },
  {
    title: 'Secure vote storage',
    description: 'Votes are stored in a protected ledger prepared for strict access control.',
    icon: ShieldCheck,
  },
  {
    title: 'Real-time monitoring',
    description: 'Election teams can track operational progress during voting.',
    icon: MonitorCheck,
  },
  {
    title: 'Audit logging',
    description: 'Important admin and election actions are prepared for traceability.',
    icon: ScrollText,
  },
  {
    title: 'Transparent publication',
    description: 'Results are published from controlled aggregation workflows.',
    icon: BarChart3,
  },
];

export const faqItems = [
  {
    question: 'Can I vote twice?',
    answer: 'No. The system is designed to allow one vote per student per position in an election.',
  },
  {
    question: 'Can I change my vote?',
    answer: 'No. Once a vote is submitted, it should be treated as final to protect election integrity.',
  },
  {
    question: 'How are results calculated?',
    answer: 'Results are prepared from the secure vote ledger and grouped by election, position, and candidate.',
  },
  {
    question: 'What happens if my account is not verified?',
    answer: 'You will not be allowed to vote until your student record is reviewed and verified.',
  },
  {
    question: 'Can candidates vote?',
    answer: 'Yes. Candidates are still students and may vote if their voter account is verified and eligible.',
  },
];

