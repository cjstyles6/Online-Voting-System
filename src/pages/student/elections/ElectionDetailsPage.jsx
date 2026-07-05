import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  ShieldCheck,
  UsersRound,
  Vote,
} from 'lucide-react';
import { ElectionCountdown } from '@/components/countdown/ElectionCountdown.jsx';
import { ElectionTimeline } from '@/components/elections/ElectionTimeline.jsx';
import { ElectionStatusBadge } from '@/components/status/ElectionStatusBadge.jsx';
import { ParticipationBadge } from '@/components/status/ParticipationBadge.jsx';
import { ROUTES } from '@/constants/routes.js';
import { useElectionDetails } from '@/hooks/queries/useElectionDetails.js';

function formatDate(date) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function ElectionDetailsPage() {
  const { id } = useParams();
  const { data: election, error, isError, isLoading, refetch } = useElectionDetails(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-11 w-44 animate-pulse rounded-2xl bg-white/80" />
        <section className="h-80 animate-pulse rounded-3xl bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]" />
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div className="h-36 animate-pulse rounded-2xl bg-white/75" key={item} />
          ))}
        </section>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl">
        <Link
          className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.elections}
        >
          <ArrowLeft size={17} />
          Back to elections
        </Link>
        <section className="rounded-2xl border border-red-200 bg-white/90 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-red-600">Election unavailable</p>
          <h1 className="mt-3 text-2xl font-black text-slate-950">Could not load election details.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            {error?.message || 'Supabase returned an unexpected error while loading this election.'}
          </p>
          <button
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            onClick={() => refetch()}
            type="button"
          >
            Retry
          </button>
        </section>
      </div>
    );
  }

  if (!election) {
    return <Navigate replace to={ROUTES.student.elections} />;
  }

  const voteProgress = election.totalVotesRequired
    ? Math.round((election.votesCompleted / election.totalVotesRequired) * 100)
    : 0;
  const countdownTarget = election.filterStatus === 'scheduled' ? election.votingStartsAt : election.votingEndsAt;

  return (
    <div className="mx-auto max-w-7xl">
      <Link
        className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        to={ROUTES.student.elections}
      >
        <ArrowLeft size={17} />
        Back to elections
      </Link>

      <section className="overflow-hidden rounded-3xl bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(11,45,99,0.24)] sm:p-8">
        <div className={`h-1.5 rounded-full bg-gradient-to-r ${election.accent}`} />
        <div className="mt-7 grid gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
          <div>
            <div className="flex flex-wrap gap-2">
              <ElectionStatusBadge status={election.status} />
              <ParticipationBadge state={election.participation} />
              <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-black text-white">
                {election.timelineStatus}
              </span>
            </div>
            <h1 className="mt-5 max-w-4xl text-3xl font-black leading-tight sm:text-5xl">
              {election.title}
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-blue-50/76 sm:text-base">
              {election.description}
            </p>
          </div>

          <motion.div
            className="rounded-3xl border border-white/12 bg-white/10 p-5 backdrop-blur-xl"
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ElectionCountdown
              label={election.filterStatus === 'scheduled' ? 'Voting starts in' : 'Voting closes in'}
              targetDate={countdownTarget}
            />
          </motion.div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Academic Session', value: election.academicSession, icon: CalendarClock },
          { label: 'Positions', value: election.positionsCount, icon: Vote },
          { label: 'Candidates', value: election.candidatesCount, icon: UsersRound },
          { label: 'Vote Progress', value: `${voteProgress}%`, icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <article
              className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl"
              key={item.label}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0b2d63]/8 text-[#0b2d63]">
                <Icon size={20} />
              </span>
              <p className="mt-4 text-2xl font-black text-slate-950">{item.value}</p>
              <p className="mt-1 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                {item.label}
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Voting period</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Official election schedule</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Starts</p>
              <p className="mt-2 text-sm font-black leading-6 text-slate-800">{formatDate(election.votingStartsAt)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Ends</p>
              <p className="mt-2 text-sm font-black leading-6 text-slate-800">{formatDate(election.votingEndsAt)}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Result publication</p>
            <p className="mt-2 text-sm font-black leading-6 text-slate-800">
              {election.resultStatus}
              {election.resultsPublishedAt ? ` - ${formatDate(election.resultsPublishedAt)}` : ''}
            </p>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Vote progress</span>
              <span>
                {election.votesCompleted}/{election.totalVotesRequired} positions
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#0b2d63] to-cyan-300"
                initial={{ width: 0 }}
                animate={{ width: `${voteProgress}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          <Link
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0b2d63] px-5 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#103b7a]"
            to={ROUTES.student.voteElection(election.id)}
          >
            Continue to Vote
            <ArrowRight size={18} />
          </Link>
        </article>

        <article className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Trust layer</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Security and transparency</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {election.highlights.map((item) => {
              const Icon = item.icon;

              return (
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4" key={item.label}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b2d63] shadow-sm">
                    <Icon size={18} />
                  </span>
                  <p className="text-sm font-black text-slate-800">{item.label}</p>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="mt-6">
        <ElectionTimeline steps={election.timelineEvents} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
	          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Positions</p>
	          <h2 className="mt-2 text-xl font-black text-slate-950">Available positions</h2>
	          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {election.positionsDetailed.length ? election.positionsDetailed.map((position) => (
              <div className="rounded-2xl bg-slate-50 p-4" key={position.id}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-black text-slate-800">{position.title}</p>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#0b2d63]">
                    {position.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                {position.description ? (
                  <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">{position.description}</p>
                ) : null}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-slate-500">
                  <span>{position.seatsCount} seat{position.seatsCount === 1 ? '' : 's'}</span>
                  <span>{position.candidateCount} candidate{position.candidateCount === 1 ? '' : 's'}</span>
                </div>
              </div>
            )) : (
	              <div className="rounded-2xl bg-slate-50 p-4 text-sm font-black text-slate-600">
	                No positions are visible for this election yet.
	              </div>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Candidates</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Candidate previews</h2>
          <div className="mt-5 grid gap-4">
            {Object.entries(election.candidatesByPosition).length ? Object.entries(election.candidatesByPosition).map(([position, candidates]) => (
	              <div className="rounded-2xl bg-slate-50 p-4" key={position}>
	                <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">{position}</p>
	                <div className="mt-3 grid gap-3">
                  {candidates.map((candidate) => (
                    <div className="flex items-start gap-4 rounded-2xl bg-white p-3" key={candidate.id}>
                      {candidate.imageUrl ? (
                        <img
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                          src={candidate.imageUrl}
                        />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0b2d63] text-sm font-black text-white">
                          {candidate.initials}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-950">{candidate.displayName}</p>
                        <p className="mt-1 text-xs font-bold text-slate-500">{candidate.slogan || 'No slogan provided'}</p>
                        {candidate.manifestoPreview ? (
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                            {candidate.manifestoPreview}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
	                </div>
	              </div>
            )) : (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm font-black text-slate-600">
                Approved candidate previews will appear here once published.
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0b2d63]/8 text-[#0b2d63]">
            <FileText size={20} />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Election rules</p>
            <h2 className="text-xl font-black text-slate-950">Important rules before voting</h2>
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {election.rules.length ? election.rules.map((rule) => (
            <div className="flex gap-3 rounded-2xl bg-slate-50 p-4" key={rule}>
              <ShieldCheck className="mt-0.5 shrink-0 text-[#0b2d63]" size={18} />
              <p className="text-sm font-semibold leading-6 text-slate-600">{rule}</p>
            </div>
          )) : (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm font-black text-slate-600">
              No election rules have been published yet.
            </div>
          )}
          {election.settings.map((setting) => (
            <div className="flex gap-3 rounded-2xl bg-slate-50 p-4" key={setting.key}>
              <ShieldCheck className="mt-0.5 shrink-0 text-[#0b2d63]" size={18} />
              <p className="text-sm font-semibold leading-6 text-slate-600">
                {setting.description || setting.key}: {typeof setting.value === 'object' ? JSON.stringify(setting.value) : String(setting.value)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
