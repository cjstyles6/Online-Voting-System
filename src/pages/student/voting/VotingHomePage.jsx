import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes';
import { useVoteNow } from '@/hooks/queries/useVoting.js';

const statusStyles = {
  'in-progress': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'not-started': 'border-blue-200 bg-blue-50 text-blue-700',
  completed: 'border-slate-200 bg-slate-50 text-slate-600',
};

const statusCopy = {
  'in-progress': 'Open',
  'not-started': 'Scheduled',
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

function turnout(election) {
  if (!election.participation.total) {
    return 0;
  }

  return Math.round((election.participation.voted / election.participation.total) * 100);
}

function VotingElectionCard({ election, reduceMotion }) {
  const percentage = turnout(election);
  const isOpen = election.status === 'in-progress' || election.status === 'completed';

  return (
    <motion.article
      layout
      className="vote-reveal rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_26px_80px_rgba(15,23,42,0.12)] sm:p-6"
      transition={{ duration: reduceMotion ? 0 : 0.22 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded-full border px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] ${
            statusStyles[election.status] ?? statusStyles.completed
          }`}
        >
          {statusCopy[election.status] ?? election.status}
        </span>
        <span className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
          Ends {formatDateTime(election.endDate)}
        </span>
      </div>

      <h2 className="mt-5 text-2xl font-black leading-tight text-slate-950">{election.title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-500">{election.description}</p>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-slate-500">
          <span>Participation</span>
          <span>{percentage}%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-[#071832]"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">Voted</p>
          <p className="mt-2 text-lg font-black text-slate-950">
            {election.participation.voted.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">Positions</p>
          <p className="mt-2 text-lg font-black text-slate-950">
            {election.participation.total.toLocaleString()}
          </p>
        </div>
      </div>

      <Link
        aria-disabled={!isOpen}
        className={`mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-black transition ${
          isOpen
            ? 'bg-[#071832] text-white hover:-translate-y-0.5 hover:bg-[#0b2d63]'
            : 'cursor-not-allowed bg-slate-100 text-slate-400'
        }`}
        onClick={(event) => {
          if (!isOpen) {
            event.preventDefault();
          }
        }}
        to={ROUTES.student.voteElection(election.id)}
      >
        {election.status === 'completed' ? 'View Ballot' : isOpen ? 'Start Voting' : 'Not Open Yet'}
        {isOpen ? <ArrowRight size={16} strokeWidth={2.4} /> : null}
      </Link>
    </motion.article>
  );
}

export function VotingHomePage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useVoteNow();
  const activeElections = data?.activeElections || [];
  const featuredElection = activeElections[0];
  const totals = useMemo(
    () =>
      activeElections.reduce(
        (sum, election) => ({
          voted: sum.voted + election.participation.voted,
          total: sum.total + election.participation.total,
          open: sum.open + (election.status === 'in-progress' ? 1 : 0),
        }),
        { voted: 0, total: 0, open: 0 },
      ),
    [activeElections],
  );

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.vote-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="vote-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Secure voting center
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Cast your vote from a focused, verified ballot workspace.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Open available elections, review participation progress, and continue into the
                position-by-position voting flow.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{totals.open}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Open
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{totals.voted.toLocaleString()}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Votes Cast
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{totals.total ? Math.round((totals.voted / totals.total) * 100) : 0}%</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Turnout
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
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-blue-100/68">
                  <span>Participation</span>
                  <span>{turnout(featuredElection)}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
                  <motion.div
                    className="h-full rounded-full bg-cyan-200"
                    initial={{ width: 0 }}
                    animate={{ width: `${turnout(featuredElection)}%` }}
                    transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
                  />
                </div>
              </div>
              <Link
                className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-black text-[#071832] transition hover:-translate-y-0.5 hover:bg-blue-50"
                to={ROUTES.student.voteElection(featuredElection.id)}
              >
                Open Ballot
                <ArrowRight size={16} strokeWidth={2.4} />
              </Link>
            </motion.div>
          ) : null}
        </div>
      </section>

      {isError ? (
        <Alert
          message={error?.message || 'Unable to load active elections from Supabase.'}
          title="Voting center unavailable"
          type="error"
        />
      ) : null}

      {!isLoading && data && !data.isVerified ? (
        <Alert
          message="Your student verification must be approved before you can cast a vote."
          title="Verification required"
          type="warning"
        />
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {isLoading ? (
          [0, 1].map((item) => (
            <div
              className="h-96 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
              key={item}
            />
          ))
        ) : activeElections.length ? (
          activeElections.map((election) => (
            <VotingElectionCard election={election} key={election.id} reduceMotion={reduceMotion} />
          ))
        ) : (
          <div className="col-span-full rounded-lg border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-950">No active elections</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              There are no elections currently open for voting. Scheduled elections will appear
              here when their voting window starts.
            </p>
          </div>
        )}
      </section>

      <section className="vote-reveal rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
          Security guarantee
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Private, verified, and final</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            {
              title: 'Receipt generated',
              description: 'Each recorded vote receives a receipt hash from the saved Supabase vote row.',
            },
            {
              title: 'Verified voter access',
              description: 'The ballot unlocks only for authenticated students with verified student records.',
            },
            {
              title: 'One vote per position',
              description: 'Existing votes are checked before submission and database constraints block duplicates.',
            },
          ].map((item) => (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4" key={item.title}>
              <p className="text-sm font-black text-slate-900">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
