import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Edit,
  ListOrdered,
  Settings,
  ShieldCheck,
  UserSquare2,
  Users,
  Vote,
} from 'lucide-react';
import ElectionStatusBadge from '@/components/admin/elections/ElectionStatusBadge';
import ElectionTimeline from '@/components/admin/elections/ElectionTimeline';
import { DashboardCard, EmptyState, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { CardTransition } from '@/components/admin/transitions';
import { useAdminElectionDetails } from '@/hooks/queries/useAdminElectionDetails.js';
import { useElectionStatusActions } from '@/hooks/mutations/useElectionStatusActions.js';
import { ROUTES } from '@/constants/routes';

const statusActions = ['draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled'];

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatStatus(status) {
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function ElectionDetailsPage() {
  const { id } = useParams();
  const { data: election, error, isLoading } = useAdminElectionDetails(id);
  const statusMutation = useElectionStatusActions();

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
        title="Unable to load election"
        description={error.message || 'Supabase could not return this election record.'}
      />
    );
  }

  if (!election) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Election not found"
        description="This election record does not exist or your admin account cannot access it."
      />
    );
  }

  const stats = election.statistics || {};

  return (
    <div className="space-y-7">
      <Link
        to={ROUTES.admin.elections}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Elections Hub
      </Link>

      <section className="overflow-hidden rounded-2xl border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="grid gap-7 p-6 sm:p-8 xl:grid-cols-[1fr_auto] xl:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <ElectionStatusBadge status={election.status} className="bg-white text-[#0b2d63]" />
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-blue-100">
                <ShieldCheck size={14} />
                Protected election record
              </span>
            </div>

            <h1 className="mt-6 max-w-4xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
              {election.title}
            </h1>

            <p className="mt-3 max-w-3xl text-sm font-semibold leading-6 text-blue-50/78">
              {election.description || 'No description has been added yet.'}
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-blue-50/82">
              <span className="rounded-full bg-white/10 px-3 py-1.5">{election.slug}</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">{election.academicSession}</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">{election.positionsCount} positions</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">{election.approvedCandidatesCount} approved candidates</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to={ROUTES.admin.electionPositions(election.id)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/10 px-4 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-white/15"
            >
              <ListOrdered className="h-4 w-4" />
              Positions
            </Link>
            <Link
              to={`/admin/elections/${election.id}/edit`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-[#0b2d63] shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Edit className="h-4 w-4" />
              Edit
            </Link>
            <select
              value={election.statusRaw}
              onChange={(event) => statusMutation.mutate({ electionId: election.id, status: event.target.value })}
              disabled={statusMutation.isPending}
              className="h-11 rounded-2xl border border-white/12 bg-white/10 px-3 text-sm font-black text-white outline-none transition hover:bg-white/15 disabled:opacity-60"
              aria-label="Change election status"
            >
              {statusActions.map((status) => (
                <option key={status} value={status} className="text-slate-900">
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid border-t border-white/10 bg-white/[0.04] sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Voting Starts', formatDate(election.votingStartsAt)],
            ['Voting Ends', formatDate(election.votingEndsAt)],
            ['Votes Cast', election.votesCount.toLocaleString()],
            ['Progress', `${election.votingProgress}%`],
          ].map(([label, value]) => (
            <div className="border-white/10 p-5 sm:border-r last:border-r-0" key={label}>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/55">{label}</p>
              <p className="mt-2 text-sm font-black text-white">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {statusMutation.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
          {statusMutation.error.message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <CardTransition delay={0.02}>
          <DashboardCard title="Total Positions" value={stats.totalPositions || 0} icon={Users} description="active positions" />
        </CardTransition>
        <CardTransition delay={0.05}>
          <DashboardCard title="Votes Cast" value={(stats.totalVotesCast || 0).toLocaleString()} icon={Vote} trend="up" trendValue="Recorded" description="ballots submitted" />
        </CardTransition>
        <CardTransition delay={0.08}>
          <DashboardCard title="Turnout Placeholder" value={`${stats.turnout || 0}%`} icon={ShieldCheck} trend="neutral" trendValue="Pending voter roll" description="participation" />
        </CardTransition>
        <CardTransition delay={0.11}>
          <DashboardCard title="Approved Candidates" value={stats.totalApprovedCandidates || 0} icon={UserSquare2} description={`${election.positionsCount} positions`} />
        </CardTransition>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard
          title="Election Lifecycle"
          description="Track the operational stage of this election from setup to publication."
        >
          <ElectionTimeline currentStatus={election.status} />
        </SectionCard>

        <SectionCard title="Election Summary" description="Administrative snapshot">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Current status</p>
              <div className="mt-2">
                <ElectionStatusBadge status={election.status} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <CalendarDays className="h-5 w-5 text-[#0b2d63]" />
                <p className="mt-3 text-xs font-black uppercase tracking-[0.14em] text-slate-400">Results</p>
                <p className="mt-1 text-sm font-black text-slate-900">{election.resultStatus}</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <Settings className="h-5 w-5 text-[#0b2d63]" />
                <p className="mt-3 text-xs font-black uppercase tracking-[0.14em] text-slate-400">Visibility</p>
                <p className="mt-1 text-sm font-black text-slate-900">{election.visibility.replace('_', ' ')}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2">
                <StatusBadge status="Ready for review" showDot={false} />
              </div>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
                Use this record to review timing, candidate readiness, participation, and lifecycle status before publishing official results.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Timeline Dates" description="Nomination, campaign, and voting windows from Supabase">
          <div className="space-y-3">
            {election.timelineEvents.length ? election.timelineEvents.map((event) => (
              <div key={event.id} className="rounded-lg border border-slate-100 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-slate-900">{event.title}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{event.eventType}</p>
                  </div>
                  <span className="text-right text-xs font-bold leading-5 text-slate-500">{event.description}</span>
                </div>
              </div>
            )) : (
              <EmptyState icon={CalendarDays} title="No timeline events" description="Timeline rows will appear after dates are added." className="p-8" />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Candidate Summary" description="Approved candidates grouped by position">
          <div className="space-y-3">
            {Object.entries(election.candidatesByPosition || {}).length ? Object.entries(election.candidatesByPosition).map(([position, candidates]) => (
              <div key={position} className="rounded-lg border border-slate-100 bg-white/70 p-4">
                <p className="text-sm font-black text-slate-900">{position}</p>
                <div className="mt-3 space-y-2">
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-bold text-slate-600">{candidate.display_name}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black text-slate-600">{candidate.votesCount} votes</span>
                    </div>
                  ))}
                </div>
              </div>
            )) : (
              <EmptyState icon={UserSquare2} title="No approved candidates" description="Approved candidates will appear here when candidate records are connected." className="p-8" />
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Participation" description="Voting totals by position">
          <div className="space-y-3">
            {election.positions.length ? election.positions.map((position) => (
              <div key={position.id} className="rounded-lg border border-slate-100 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-slate-900">{position.title}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{position.candidatesCount} approved candidates</p>
                  </div>
                  <span className="text-lg font-black text-[#0b2d63]">{position.votesCount}</span>
                </div>
              </div>
            )) : (
              <EmptyState icon={ListOrdered} title="No positions yet" description="Positions will appear after they are added to this election." className="p-8" />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Recent Audit Activity" description="Election audit trail">
          <div className="space-y-3">
            {election.recentAuditActivity.length ? election.recentAuditActivity.map((log) => (
              <div key={log.id} className="rounded-lg border border-slate-100 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-slate-900">{log.action}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{log.entityType}</p>
                  </div>
                  <span className="text-right text-xs font-bold text-slate-500">{formatDate(log.createdAt)}</span>
                </div>
              </div>
            )) : (
              <EmptyState icon={ShieldCheck} title="No recent audit entries" description="Election create, update, status, and vote audit activity will appear here." className="p-8" />
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
