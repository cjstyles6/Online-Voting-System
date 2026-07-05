import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, LayoutGrid, List, Search } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';
import { useElections } from '@/hooks/queries/useElections.js';
import { electionService } from '@/services/supabase/electionService.js';

const statusCopy = {
  draft: 'Draft',
  active: 'Active',
  scheduled: 'Upcoming',
  paused: 'Paused',
  completed: 'Completed',
  archived: 'Archived',
  cancelled: 'Cancelled',
};

const statusStyles = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  draft: 'border-slate-200 bg-slate-50 text-slate-500',
  scheduled: 'border-blue-200 bg-blue-50 text-blue-700',
  paused: 'border-amber-200 bg-amber-50 text-amber-700',
  completed: 'border-slate-200 bg-slate-50 text-slate-600',
  archived: 'border-slate-200 bg-slate-50 text-slate-500',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
};

const participationCopy = {
  not_participated: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function groupCount(elections, status) {
  return elections.filter((election) => (election.filterStatus || election.status) === status).length;
}

function getProgress(election) {
  if (!election.totalVotesRequired) {
    return 0;
  }

  return Math.min(100, Math.round((election.votesCompleted / election.totalVotesRequired) * 100));
}

function FilterButton({ active, children, onClick }) {
  return (
    <button
      className={`min-h-10 rounded-lg px-4 text-xs font-black uppercase tracking-[0.12em] transition ${
        active ? 'bg-[#071832] text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function ViewToggle({ setViewMode, viewMode }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1">
      <button
        aria-label="Grid view"
        className={`flex h-10 items-center justify-center rounded-md transition ${
          viewMode === 'grid' ? 'bg-[#071832] text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
        onClick={() => setViewMode('grid')}
        type="button"
      >
        <LayoutGrid size={17} />
      </button>
      <button
        aria-label="List view"
        className={`flex h-10 items-center justify-center rounded-md transition ${
          viewMode === 'list' ? 'bg-[#071832] text-white' : 'text-slate-500 hover:bg-slate-50'
        }`}
        onClick={() => setViewMode('list')}
        type="button"
      >
        <List size={17} />
      </button>
    </div>
  );
}

function ElectionCard({ election, reduceMotion, viewMode }) {
  const progress = getProgress(election);
  const isList = viewMode === 'list';

  return (
    <motion.article
      layout
      className={`election-reveal overflow-hidden rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_26px_80px_rgba(15,23,42,0.12)] ${
        isList ? 'p-5' : 'p-5 sm:p-6'
      }`}
      transition={{ duration: reduceMotion ? 0 : 0.22 }}
    >
      <div className={isList ? 'grid gap-5 lg:grid-cols-[1fr_240px_170px]' : 'space-y-6'}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] ${
                statusStyles[election.status] ?? statusStyles.completed
              }`}
            >
              {statusCopy[election.status] ?? election.status}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-500">
              {participationCopy[election.participation]}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-500">
              {election.timelineStatus}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-black leading-tight text-slate-950">{election.title}</h2>
          <p className="mt-2 text-sm font-semibold text-[#0b2d63]">
            {election.academicSession} academic session
          </p>
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">{election.description}</p>
        </div>

        <div className={isList ? 'self-center' : 'grid grid-cols-2 gap-3'}>
          <div className={isList ? 'grid grid-cols-2 gap-3' : 'contents'}>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Positions
              </p>
              <p className="mt-2 text-lg font-black text-slate-950">{election.positionsCount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                Candidates
              </p>
              <p className="mt-2 text-lg font-black text-slate-950">{election.candidatesCount}</p>
            </div>
          </div>
        </div>

        <div className={isList ? 'self-center' : ''}>
          <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-slate-500">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="h-full rounded-full bg-[#071832]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-4 text-xs font-bold leading-5 text-slate-500">
            {formatDateTime(election.votingStartsAt)} - {formatDateTime(election.votingEndsAt)}
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#071832] px-4 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
            to={ROUTES.student.electionDetails(election.id)}
          >
            View Election
            <ArrowRight size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function ElectionSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          className="h-72 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
          key={item}
        />
      ))}
    </div>
  );
}

function ElectionsError({ error, onRetry }) {
  return (
    <section className="rounded-lg border border-red-200 bg-white/90 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-red-600">Elections unavailable</p>
      <h1 className="mt-3 text-2xl font-black text-slate-950">Could not load elections.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
        {error?.message || 'Supabase returned an unexpected error while loading elections.'}
      </p>
      <button
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
        onClick={onRetry}
        type="button"
      >
        Retry
      </button>
    </section>
  );
}

export function ElectionsPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    session: 'all',
    sort: 'latest',
  });

  const { data: elections = [], error, isError, isLoading, refetch } = useElections();

  const sessions = useMemo(
    () => [...new Set(elections.map((election) => election.academicSession))],
    [elections],
  );

  const featuredElection = useMemo(
    () => elections.find((election) => election.filterStatus === 'active') ?? elections[0],
    [elections],
  );

  const filteredElections = useMemo(() => {
    const search = filters.search.toLowerCase().trim();

    return elections
      .filter((election) => {
        const matchesSearch =
          !search ||
          election.title.toLowerCase().includes(search) ||
          election.academicSession.toLowerCase().includes(search) ||
          election.description.toLowerCase().includes(search) ||
          election.positions.some((position) => position.toLowerCase().includes(search));
        const matchesStatus = filters.status === 'all' || (election.filterStatus || election.status) === filters.status;
        const matchesSession = filters.session === 'all' || election.academicSession === filters.session;

        return matchesSearch && matchesStatus && matchesSession;
      })
      .sort((a, b) => {
        if (filters.sort === 'oldest') {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }

        if (filters.sort === 'title') {
          return a.title.localeCompare(b.title);
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [elections, filters]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.election-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [filteredElections.length, reduceMotion]);

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl">
        <ElectionsError error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="election-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Election center
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Browse elections with the full ballot context in view.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Review voting windows, positions, candidate counts, and your participation status
                before opening a secure ballot.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{groupCount(elections, 'active')}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Active
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{groupCount(elections, 'scheduled')}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Upcoming
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{groupCount(elections, 'completed')}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Completed
                  </p>
                </div>
              </div>
            </div>
          </div>

          {featuredElection ? (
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
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
                Featured ballot
              </p>
              <h2 className="mt-3 text-2xl font-black leading-tight">{featuredElection.title}</h2>
              <p className="mt-3 text-sm leading-6 text-blue-50/70">{featuredElection.description}</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{featuredElection.positionsCount}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Positions
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{featuredElection.candidatesCount}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Candidates
                  </p>
                </div>
              </div>
              <Link
                className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
                to={ROUTES.student.electionDetails(featuredElection.id)}
              >
                Open Featured Election
                <ArrowRight size={16} strokeWidth={2.4} />
              </Link>
            </motion.div>
          ) : null}
        </div>
      </section>

      <section className="election-reveal rounded-lg border border-white/70 bg-white/88 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_0.8fr_0.8fr_auto]">
          <label className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-slate-500">
            <Search size={17} />
            <input
              className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
              onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              placeholder="Search elections, positions, or descriptions"
              value={filters.search}
            />
          </label>

          <select
            className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
            onChange={(event) => setFilters((current) => ({ ...current, session: event.target.value }))}
            value={filters.session}
          >
            <option value="all">All sessions</option>
            {sessions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>

          <select
            className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
            onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value }))}
            value={filters.sort}
          >
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A-Z</option>
          </select>

          <ViewToggle setViewMode={setViewMode} viewMode={viewMode} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {electionService.filterableStatuses.map((status) => (
            <FilterButton
              active={filters.status === status}
              key={status}
              onClick={() => setFilters((current) => ({ ...current, status }))}
            >
              {status === 'all' ? 'All' : statusCopy[status] ?? status}
            </FilterButton>
          ))}
        </div>
      </section>

      <section>
        {isLoading ? (
          <ElectionSkeleton />
        ) : filteredElections.length ? (
          <div className={viewMode === 'grid' ? 'grid gap-4 lg:grid-cols-3' : 'grid gap-4'}>
            {filteredElections.map((election) => (
              <ElectionCard
                election={election}
                key={election.id}
                reduceMotion={reduceMotion}
                viewMode={viewMode}
              />
            ))}
          </div>
        ) : (
          <section className="rounded-lg border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-950">No elections found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              No visible elections match your current search or filter. Active and scheduled
              elections will appear here once published.
            </p>
          </section>
        )}
      </section>
    </div>
  );
}
