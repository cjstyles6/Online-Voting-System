import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import CandidateStatusBadge from '@/components/admin/candidates/CandidateStatusBadge.jsx';
import ElectionStatusBadge from '@/components/admin/elections/ElectionStatusBadge.jsx';
import UserStatusBadge from '@/components/admin/users/UserStatusBadge.jsx';
import { DashboardCard, EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { ROUTES } from '@/constants/routes.js';
import { useAdminDashboard } from '@/hooks/queries/useAdminDashboard.js';

const statCardConfig = [
  ['totalStudents', 'Total Students', Users, 'student profiles'],
  ['verifiedStudents', 'Verified Students', ShieldCheck, 'eligible voters'],
  ['pendingVerifications', 'Pending Verifications', Clock3, 'awaiting review'],
  ['totalCandidates', 'Total Candidates', Award, 'all applications'],
  ['pendingCandidates', 'Pending Candidates', ClipboardCheck, 'approval queue'],
  ['approvedCandidates', 'Approved Candidates', CheckCircle2, 'public ballot-ready'],
  ['activeElections', 'Active Elections', Vote, 'voting now'],
  ['upcomingElections', 'Upcoming Elections', Clock3, 'scheduled windows'],
  ['completedElections', 'Completed Elections', CheckCircle2, 'closed cycles'],
  ['totalVotesCast', 'Total Votes Cast', Vote, 'ledger entries'],
  ['averageTurnout', 'Average Turnout', FileText, 'active/completed avg'],
  ['publishedResults', 'Published Results', FileText, 'student visible'],
];

function formatValue(key, value) {
  if (key === 'averageTurnout') {
    return `${value || 0}%`;
  }

  return Number(value || 0).toLocaleString();
}

function AdminMetricGrid({ statistics }) {
  return (
    <div className="dashboard-overview-reveal grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statCardConfig.map(([key, title, Icon, description]) => (
        <DashboardCard
          description={description}
          icon={Icon}
          key={key}
          title={title}
          value={formatValue(key, statistics?.[key])}
        />
      ))}
    </div>
  );
}

function EmptyQueue({ description, title }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-200 bg-white/60 p-8 text-center">
      <p className="text-sm font-black text-slate-800">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function ElectionTable({ elections }) {
  if (!elections.length) {
    return (
      <EmptyQueue
        description="Active and upcoming elections will appear here when they exist in Supabase."
        title="No active or upcoming elections"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50/80">
          <tr>
            {['Election', 'Status', 'Window', 'Positions', 'Votes', ''].map((heading) => (
              <th
                className="px-4 py-3 text-left text-xs font-black uppercase tracking-[0.14em] text-slate-400"
                key={heading}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white/60">
          {elections.map((election) => (
            <tr className="transition hover:bg-blue-50/40" key={election.id}>
              <td className="px-4 py-4">
                <p className="font-black text-slate-950">{election.title}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{election.academicSession}</p>
              </td>
              <td className="px-4 py-4">
                <ElectionStatusBadge status={election.status} />
              </td>
              <td className="px-4 py-4 text-sm font-semibold text-slate-600">{election.votingWindow}</td>
              <td className="px-4 py-4 text-sm font-black text-slate-800">{election.positionsCount}</td>
              <td className="px-4 py-4 text-sm font-black text-slate-800">{election.votesCast}</td>
              <td className="px-4 py-4 text-right">
                <Link className="text-sm font-black text-[#0b2d63] hover:text-blue-700" to={election.actionRoute}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CandidateQueue({ candidates }) {
  if (!candidates.length) {
    return (
      <EmptyQueue
        description="Submitted and under review candidate applications will appear here."
        title="No candidate approvals pending"
      />
    );
  }

  return (
    <div className="space-y-3">
      {candidates.map((candidate) => (
        <Link
          className="block rounded-lg border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
          key={candidate.id}
          to={candidate.actionRoute}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-black text-slate-950">{candidate.displayName}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {candidate.position} / {candidate.election}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                {candidate.submittedLabel}
              </p>
            </div>
            <CandidateStatusBadge status={candidate.status} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function VerificationQueue({ verifications }) {
  if (!verifications.length) {
    return (
      <EmptyQueue
        description="Pending student verification records will appear here."
        title="No verification reviews pending"
      />
    );
  }

  return (
    <div className="space-y-3">
      {verifications.map((verification) => (
        <Link
          className="block rounded-lg border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
          key={verification.id}
          to={verification.actionRoute}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-black text-slate-950">{verification.fullName}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {verification.studentNumber} / {verification.department} / {verification.level}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                {verification.submittedLabel}
              </p>
            </div>
            <UserStatusBadge status={verification.status} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function AuditActivity({ activity }) {
  if (!activity.length) {
    return (
      <EmptyQueue
        description="Admin audit activity will appear here after sensitive actions are logged."
        title="No audit activity available"
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {activity.map((log) => (
        <div className="py-4 first:pt-0 last:pb-0" key={log.id}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-black text-slate-950">{log.action}</p>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
              {log.createdLabel}
            </span>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {log.actor} / {log.entityType}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const rootRef = useRef(null);
  const { data, error, isError, isLoading, refetch } = useAdminDashboard();

  useLayoutEffect(() => {
    if (!rootRef.current || isLoading) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.dashboard-overview-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.42, ease: 'power2.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [data, isLoading]);

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader className="h-40" variant="card" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonLoader key={index} variant="card" />
          ))}
        </div>
        <SkeletonLoader variant="table" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Overview"
          title="Admin Dashboard"
          description="Supabase returned an error while loading the admin overview."
        />
        <EmptyState
          action={
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0b2d63] px-5 text-sm font-black text-white transition hover:bg-[#08204b]"
              onClick={() => refetch()}
              type="button"
            >
              Retry
            </button>
          }
          description={error?.message || 'Unable to load admin dashboard data.'}
          icon={AlertCircle}
          title="Dashboard unavailable"
        />
      </div>
    );
  }

  const statistics = data?.statistics || {};

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="dashboard-overview-reveal">
        <PageHeader
          eyebrow="Overview"
          title="Admin Dashboard"
          description="Monitor live elections, voter readiness, candidate approvals, and audit activity from real Supabase data."
          meta={
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge status={`${statistics.activeElections || 0} active`} showDot={false} />
              <StatusBadge status={`${statistics.pendingVerifications || 0} verifications pending`} showDot={false} />
            </div>
          }
        />
      </div>

      <section className="dashboard-overview-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Command center</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Real-time operational health for the voting platform.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              Counts, queues, votes, election windows, and audit activity are derived from Supabase tables.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Votes cast</p>
              <p className="mt-3 text-3xl font-black">{formatValue('totalVotesCast', statistics.totalVotesCast)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Turnout</p>
              <p className="mt-3 text-3xl font-black">{formatValue('averageTurnout', statistics.averageTurnout)}</p>
            </div>
          </div>
        </div>
      </section>

      <AdminMetricGrid statistics={statistics} />

      <SectionCard
        className="dashboard-overview-reveal rounded-lg"
        contentClassName="p-0"
        description="Active and upcoming election windows with live vote counts."
        title="Election Operations"
      >
        <ElectionTable elections={data?.electionTable || []} />
      </SectionCard>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          className="dashboard-overview-reveal rounded-lg"
          description="Submitted and under review candidates awaiting admin action."
          title="Candidate Approval Queue"
          action={
            <Link className="text-sm font-black text-[#0b2d63] hover:text-blue-700" to={ROUTES.admin.candidatePending}>
              View all
            </Link>
          }
        >
          <CandidateQueue candidates={data?.candidateQueue || []} />
        </SectionCard>

        <SectionCard
          className="dashboard-overview-reveal rounded-lg"
          description="Student verification records waiting for review."
          title="User Verification Queue"
          action={
            <Link className="text-sm font-black text-[#0b2d63] hover:text-blue-700" to={ROUTES.admin.userStudents}>
              View all
            </Link>
          }
        >
          <VerificationQueue verifications={data?.verificationQueue || []} />
        </SectionCard>
      </section>

      <SectionCard
        className="dashboard-overview-reveal rounded-lg"
        description="Most recent records from the audit log table."
        title="Recent Audit Activity"
        action={
          <Link className="text-sm font-black text-[#0b2d63] hover:text-blue-700" to={ROUTES.admin.auditLogs}>
            Open audit logs
          </Link>
        }
      >
        <AuditActivity activity={data?.auditActivity || []} />
      </SectionCard>
    </div>
  );
}
