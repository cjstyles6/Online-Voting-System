import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Clock3, FileText, ListChecks, Users, Vote } from 'lucide-react';
import PositionDetailsHeader from '@/components/admin/positions/PositionDetailsHeader';
import { DashboardCard, EmptyState, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { CardTransition } from '@/components/admin/transitions';
import { useAdminPositionDetails } from '@/hooks/queries/useAdminPositionDetails.js';

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function PositionDetailsPage() {
  const { electionId, positionId } = useParams();
  const { data, error, isLoading } = useAdminPositionDetails(electionId, positionId);
  const election = data?.election;
  const position = data?.position;

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader variant="card" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonLoader variant="card" key={index} />
          ))}
        </div>
        <SkeletonLoader variant="card" className="min-h-80" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load position"
        description={error.message || 'Supabase could not return this position.'}
      />
    );
  }

  if (!position) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Position not found"
        description="This position does not exist for the selected election."
        action={
          <Link className="text-sm font-black text-[#0b2d63]" to={`/admin/elections/${electionId}/positions`}>
            Back to positions
          </Link>
        }
      />
    );
  }

  const statistics = data?.statistics || {};
  const candidates = data?.candidates || [];
  const recentAuditActivity = data?.recentAuditActivity || [];

  return (
    <div className="space-y-7">
      <Link
        to={`/admin/elections/${electionId}/positions`}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Positions
      </Link>

      <PositionDetailsHeader election={election} position={position} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <CardTransition delay={0.02}>
          <DashboardCard title="Seat Count" value={position.seats} icon={ListChecks} description="winner slots" />
        </CardTransition>
        <CardTransition delay={0.05}>
          <DashboardCard title="Max Candidates" value={position.maxCandidates} icon={Users} description="nomination limit" />
        </CardTransition>
        <CardTransition delay={0.08}>
          <DashboardCard title="Vote Count" value={statistics.totalVotes || 0} icon={Vote} trend="neutral" trendValue="Recorded" description="real votes" />
        </CardTransition>
        <CardTransition delay={0.11}>
          <DashboardCard title="Display Order" value={position.displayOrder} icon={Clock3} description="ballot sequence" />
        </CardTransition>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Candidate List" description="Candidates attached to this position">
          {candidates.length ? (
            <div className="space-y-3">
              {candidates.slice(0, 8).map((candidate) => (
                <div key={candidate.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white/70 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-900">{candidate.displayName}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{candidate.slogan || candidate.status}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={candidate.status} showDot={false} className="capitalize" />
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black text-slate-600">
                      {candidate.votesCount} votes
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No candidates yet"
              description="Candidates for this position will appear here when candidate records are connected."
            />
          )}
        </SectionCard>

        <SectionCard title="Rules & Eligibility" description="Current contesting rules">
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#0b2d63]" />
              <p className="text-sm font-black text-slate-900">Eligibility rules</p>
            </div>
            <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
              {position.eligibilityRules || 'No eligibility rules have been added yet.'}
            </p>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Election information</p>
            <p className="mt-2 text-sm font-black text-slate-900">{election?.title}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">{election?.academicSession}</p>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Position Statistics" description="Candidate and vote totals from Supabase">
        <div className="grid gap-3 md:grid-cols-4">
          {[
            ['Total candidates', statistics.totalCandidates || 0],
            ['Approved', statistics.approvedCandidates || 0],
            ['Rejected', statistics.rejectedCandidates || 0],
            ['Total votes', statistics.totalVotes || 0],
          ].map(([label, value]) => (
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">{label}</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Activity Timeline" description="Recent related audit activity">
        <div className="grid gap-3 md:grid-cols-3">
          {recentAuditActivity.length ? recentAuditActivity.map((log) => (
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" key={log.id}>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">{formatDate(log.createdAt)}</p>
              <p className="mt-2 text-sm font-black text-slate-900">{log.action}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">{log.entityType}</p>
            </div>
          )) : (
            ['Position configured', 'Candidate review pending', 'Ballot publication pending'].map((item, index) => (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" key={item}>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Step {index + 1}</p>
                <p className="mt-2 text-sm font-black text-slate-900">{item}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">Awaiting audit activity</p>
              </div>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
