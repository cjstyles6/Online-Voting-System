import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';
import { useStudentDashboard } from '@/hooks/queries/useStudentDashboard.js';

const statusStyles = {
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Upcoming: 'border-blue-200 bg-blue-50 text-blue-700',
  Completed: 'border-slate-200 bg-slate-50 text-slate-600',
};

const actionLinks = [
  {
    label: 'Continue Voting',
    description: 'Resume the active SUG ballot',
    href: ROUTES.student.vote,
    tone: 'bg-[#071832] text-white hover:bg-[#0b2d63]',
  },
  {
    label: 'Review Candidates',
    description: 'Compare manifestos and profiles',
    href: ROUTES.student.candidates,
    tone: 'bg-white text-[#071832] ring-1 ring-slate-200 hover:bg-slate-50',
  },
  {
    label: 'Track Results',
    description: 'Follow published election outcomes',
    href: ROUTES.student.results,
    tone: 'bg-white text-[#071832] ring-1 ring-slate-200 hover:bg-slate-50',
  },
];

const emptyDashboardData = {
  dashboardStats: [],
  electionPreviews: [],
  participationStatus: {
    completedPositions: 0,
    progress: 0,
    summary: 'Loading student participation status.',
    title: 'Election Participation',
    totalPositions: 0,
  },
  participationTrend: [],
  recentActivities: [],
  reminders: [],
  studentProfile: {
    candidateApplication: null,
    department: 'Department pending',
    fullName: 'Account profile',
    level: 'Level pending',
    matricNumber: 'Student number pending',
    roles: [],
    verificationStatus: 'Pending',
  },
};

function getCandidateApplicationAction(studentProfile) {
  const application = studentProfile.candidateApplication;
  const status = application?.status?.toLowerCase().replaceAll(' ', '_');

  if (status === 'approved') {
    return {
      label: 'Open Candidate Dashboard',
      description: `${application.position || application.displayName || 'Candidate'} portal is available`,
      href: ROUTES.candidate.dashboard,
      tone: 'bg-[#0b2d63] text-white hover:bg-[#071832]',
      disabled: false,
    };
  }

  if (status === 'submitted' || status === 'under_review') {
    return {
      label: 'Application Under Review',
      description: 'Candidate dashboard unlocks after approval',
      href: null,
      tone: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
      disabled: true,
    };
  }

  return {
    label: 'Apply as Candidate',
    description: 'Submit your manifesto for admin review',
    href: ROUTES.student.applyCandidate,
    tone: 'bg-white text-[#071832] ring-1 ring-slate-200 hover:bg-slate-50',
    disabled: false,
  };
}

function formatDateTime(value) {
  if (!value) {
    return 'Not scheduled';
  }

  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function getElectionProgress(election) {
  if (!election.positions) {
    return 0;
  }

  return Math.min(100, Math.round((election.votesCast / election.positions) * 100));
}

function getEmptyElection() {
  return {
    endsAt: null,
    id: null,
    isEmpty: true,
    positions: 0,
    subtitle: 'No active voting window is currently open.',
    title: 'No active election',
    votesCast: 0,
  };
}

function DashboardPanel({ children, className = '' }) {
  return (
    <article
      className={`dashboard-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

export function StudentDashboardPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const {
    data: dashboardData,
    error,
    isError,
    isLoading,
    refetch,
  } = useStudentDashboard();

  const {
    dashboardStats,
    electionPreviews,
    participationStatus,
    participationTrend,
    recentActivities,
    reminders,
    studentProfile,
  } = dashboardData ?? emptyDashboardData;

  const activeElection = useMemo(
    () => electionPreviews.find((election) => election.status === 'Active') ?? electionPreviews[0] ?? getEmptyElection(),
    [electionPreviews],
  );

  const activeElectionProgress = getElectionProgress(activeElection);
  const hasOpenBallot = Boolean(activeElection.id && activeElection.status === 'Active');
  const hasVerifiedAccess = studentProfile.verificationStatus === 'Verified';
  const priorityActions = useMemo(
    () => [...actionLinks, getCandidateApplicationAction(studentProfile)],
    [studentProfile],
  );

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.dashboard-reveal',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.045,
        },
      );
    }, rootRef);

    return () => context.revert();
  }, [dashboardData, isLoading, reduceMotion]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]" />
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div className="h-36 animate-pulse rounded-lg border border-white/70 bg-white/75" key={item} />
          ))}
        </section>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl">
        <section className="rounded-lg border border-red-200 bg-white/90 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-red-600">Dashboard unavailable</p>
          <h1 className="mt-3 text-2xl font-black text-slate-950">Could not load your student dashboard.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            {error?.message || 'Supabase returned an unexpected error while loading your account data.'}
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

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="dashboard-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid min-h-[360px] lg:grid-cols-[1.45fr_0.9fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative flex h-full flex-col justify-between gap-10">
              <div>
                <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                  Student dashboard
                </span>
                <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-4xl lg:text-5xl">
                  Welcome back, {studentProfile.fullName.split(' ')[0]}. Your ballot is still in
                  motion.
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                  A focused workspace for active elections, candidate review, participation
                  progress, and verified student access.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{activeElection.positions}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Positions
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{activeElection.votesCast}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Votes Cast
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{activeElectionProgress}%</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Complete
                  </p>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
          >
            <div className="flex h-full flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
                  Live ballot
                </p>
                <h2 className="mt-3 text-2xl font-black leading-tight">{activeElection.title}</h2>
                <p className="mt-2 text-sm leading-6 text-blue-50/70">{activeElection.subtitle}</p>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-blue-100/68">
                    <span>Ballot progress</span>
                    <span>{activeElectionProgress}%</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
                    <motion.div
                      className="h-full rounded-full bg-cyan-200"
                      initial={{ width: 0 }}
                      animate={{ width: `${activeElectionProgress}%` }}
                      transition={{ duration: reduceMotion ? 0 : 0.9, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="border-t border-white/14 pt-4">
                    <p className="text-blue-50/58">Closes</p>
                    <p className="mt-1 font-black">{formatDateTime(activeElection.endsAt)}</p>
                  </div>
                  <div className="border-t border-white/14 pt-4">
                    <p className="text-blue-50/58">Access</p>
                    <p className="mt-1 font-black">{studentProfile.verificationStatus}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  {hasOpenBallot && hasVerifiedAccess ? (
                    <Link
                      to={ROUTES.student.vote}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      Vote Now
                      <ArrowRight size={17} strokeWidth={2.4} />
                    </Link>
                  ) : (
                    <Link
                      to={ROUTES.student.elections}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      View Elections
                      <ArrowRight size={17} strokeWidth={2.4} />
                    </Link>
                  )}
                  <Link
                    to={ROUTES.student.candidates}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-white/14"
                  >
                    View Candidates
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <DashboardPanel key={stat.id} className="p-5">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#0b2d63]/55">
              {stat.label}
            </p>
            <div className="mt-5 flex items-end justify-between gap-4">
              <p className="text-3xl font-black text-slate-950">{stat.value}</p>
              <span className="h-1.5 w-16 rounded-full bg-[#0b2d63]" />
            </div>
            <p className="mt-4 text-sm font-semibold leading-6 text-slate-500">{stat.helper}</p>
          </DashboardPanel>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
        <DashboardPanel className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
                Election board
              </p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">Available ballots</h2>
            </div>
            <Link
              to={ROUTES.student.elections}
              className="inline-flex items-center gap-2 text-sm font-black text-[#0b2d63] transition hover:text-blue-700"
            >
              Open elections
              <ArrowRight size={16} strokeWidth={2.4} />
            </Link>
          </div>

          <div className="mt-6 divide-y divide-slate-200/75">
            {electionPreviews.length ? electionPreviews.map((election) => {
              const progress = getElectionProgress(election);

              return (
                <motion.div
                  key={election.id}
                  className="grid gap-4 py-5 first:pt-0 last:pb-0 lg:grid-cols-[1fr_210px]"
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-black text-slate-950">{election.title}</h3>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] ${
                          statusStyles[election.status] ?? statusStyles.Completed
                        }`}
                      >
                        {election.status}
                      </span>
                      {election.votingStatus ? (
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-500">
                          {election.votingStatus}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{election.subtitle}</p>
                    <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Closes {formatDateTime(election.endsAt)}
                    </p>
                  </div>

                  <div className="self-center">
                    <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-slate-500">
                      <span>{election.votesCast}/{election.positions} cast</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        className="h-full rounded-full bg-[#0b2d63]"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            }) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <p className="text-sm font-black text-slate-900">No active or upcoming elections found</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Published elections will appear here once Supabase has active or scheduled records.
                </p>
              </div>
            )}
          </div>
        </DashboardPanel>

        <DashboardPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Voting readiness
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{participationStatus.title}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">{participationStatus.summary}</p>

          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.13em] text-slate-500">
              <span>Completion</span>
              <span>{participationStatus.progress}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className="h-full rounded-full bg-[#071832]"
                initial={{ width: 0 }}
                animate={{ width: `${participationStatus.progress}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.85, ease: 'easeOut' }}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="border-t border-slate-200 pt-4">
              <p className="text-2xl font-black text-slate-950">
                {participationStatus.completedPositions}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                Completed
              </p>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-2xl font-black text-slate-950">
                {participationStatus.totalPositions - participationStatus.completedPositions}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                Remaining
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-[#0b2d63]/12 bg-[#f8fbff] p-4">
            <div className="flex items-center gap-3">
              {studentProfile.avatarUrl ? (
                <img
                  alt=""
                  className="h-11 w-11 rounded-lg object-cover"
                  src={studentProfile.avatarUrl}
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0b2d63] text-xs font-black text-white">
                  {studentProfile.avatarInitials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-slate-950">{studentProfile.fullName}</p>
                <p className="truncate text-xs font-semibold text-slate-500">{studentProfile.email}</p>
              </div>
            </div>
            <div className="mt-3 grid gap-2 text-sm text-slate-500">
              <div className="flex justify-between gap-4">
                <span>Matric number</span>
                <span className="font-bold text-slate-700">{studentProfile.matricNumber}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Department</span>
                <span className="font-bold text-slate-700">{studentProfile.department}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Level</span>
                <span className="font-bold text-slate-700">{studentProfile.level}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Verification</span>
                <span className="font-bold text-slate-700">{studentProfile.verificationStatus}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Roles</span>
                <span className="max-w-[58%] text-right font-bold text-slate-700">
                  {studentProfile.roles?.length ? studentProfile.roles.join(', ') : 'student'}
                </span>
              </div>
            </div>
          </div>
        </DashboardPanel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <DashboardPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Priority actions
          </p>
          <div className="mt-5 grid gap-3">
            {priorityActions.map((action) => {
              const content = (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-black">{action.label}</p>
                    <p className="mt-1 text-xs font-semibold opacity-70">{action.description}</p>
                  </div>
                  <ArrowRight
                    size={16}
                    strokeWidth={2.4}
                    className={`shrink-0 transition ${action.disabled ? 'opacity-40' : 'group-hover:translate-x-0.5'}`}
                  />
                </div>
              );

              if (action.disabled) {
                return (
                  <div
                    aria-disabled="true"
                    className={`rounded-lg px-4 py-4 ${action.tone}`}
                    key={action.label}
                  >
                    {content}
                  </div>
                );
              }

              return (
                <Link
                  className={`group rounded-lg px-4 py-4 transition hover:-translate-y-0.5 ${action.tone}`}
                  key={action.label}
                  to={action.href}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </DashboardPanel>

        <DashboardPanel className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
                Campus pulse
              </p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">Participation trend</h2>
            </div>
            <p className="text-sm font-semibold text-slate-500">Synced from your vote records</p>
          </div>

          <div className="mt-6 flex h-64 items-end gap-3 border-b border-slate-200 pb-4">
            {participationTrend.map((day, index) => (
              <div className="flex flex-1 flex-col items-center gap-2" key={day.id}>
                <motion.div
                  className="w-full rounded-t bg-gradient-to-t from-[#071832] to-[#38bdf8]"
                  initial={{ height: 0 }}
                  animate={{ height: `${day.height}%` }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, delay: index * 0.04 }}
                  title={`${day.count} vote${day.count === 1 ? '' : 's'} on ${day.label}`}
                />
                <span className="text-[10px] font-black text-slate-400">{day.label}</span>
              </div>
            ))}
          </div>
        </DashboardPanel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <DashboardPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Activity
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Recent account timeline</h2>
          <div className="mt-6 divide-y divide-slate-200/75">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <span className="mt-2 h-2 w-2 rounded-full bg-[#0b2d63]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-black text-slate-950">{activity.title}</p>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      {activity.time}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-slate-500">{activity.description}</p>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>

        <DashboardPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Reminders
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Next things to handle</h2>
          <div className="mt-6 space-y-3">
            {reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="rounded-lg border border-slate-200 bg-white px-4 py-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-slate-950">{reminder.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{reminder.description}</p>
                  </div>
                  <span className="rounded-full bg-[#0b2d63]/8 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#0b2d63]">
                    {reminder.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      </section>
    </div>
  );
}
