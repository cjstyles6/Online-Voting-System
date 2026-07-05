import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes';
import { useStudentResultDetails } from '@/hooks/queries/useStudentResultDetails.js';

const chartColors = ['#071832', '#0b2d63', '#0284c7', '#14b8a6', '#64748b'];

function formatDateTime(value) {
  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function ResultPanel({ children, className = '' }) {
  return (
    <article
      className={`result-detail-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

function WinnerBlock({ position }) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
        Official winner
      </p>
      <div className="mt-4 flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#071832] text-lg font-black text-white">
          {position.winner.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)}
        </span>
        <div>
          <p className="text-lg font-black text-slate-950">{position.winner.name}</p>
          <p className="mt-1 text-sm font-bold text-emerald-700">
            {position.winner.votes.toLocaleString()} votes, {position.winner.percentage}%
          </p>
        </div>
      </div>
    </div>
  );
}

function CandidateResultRow({ candidate, maxVotes, reduceMotion }) {
  const width = maxVotes ? Math.round((candidate.votes / maxVotes) * 100) : 0;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-black text-slate-950">{candidate.name}</p>
        <p className="text-sm font-black text-[#0b2d63]">
          {candidate.votes.toLocaleString()} votes
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-[#071832]"
          initial={{ width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeOut' }}
        />
      </div>
      <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
        {candidate.percentage}% share
      </p>
    </div>
  );
}

export function ResultDetailsPage() {
  const { electionId } = useParams();
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data: election, error, isError, isLoading, refetch } = useStudentResultDetails(electionId);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.result-detail-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [election?.id, reduceMotion]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-11 w-44 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
          <div className="h-80 animate-pulse rounded-lg border border-white/70 bg-white/75" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.results}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to results
        </Link>
        <Alert
          message={error?.message || 'Unable to load published result details from Supabase.'}
          title="Result unavailable"
          type="error"
        />
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:bg-[#0b2d63]"
          onClick={() => refetch()}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!election) {
    return <Navigate replace to={ROUTES.student.results} />;
  }

  if (!election.isPublished) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.results}
        >
          <ArrowLeft size={17} strokeWidth={2.4} />
          Back to results
        </Link>
        <Alert
          message="This election does not have a published result snapshot available for students yet."
          title="Results not published"
          type="info"
        />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <Link
        className="result-detail-reveal inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        to={ROUTES.student.results}
      >
        <ArrowLeft size={17} strokeWidth={2.4} />
        Back to results
      </Link>

      <section className="result-detail-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-100">
                {election.status}
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                {election.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Official result publication with position winners, turnout summary, and candidate
                vote share breakdowns.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{election.totalVotes.toLocaleString()}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Votes Cast
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{election.totalVoters.toLocaleString()}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Eligible
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{election.turnout}%</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Turnout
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
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Publication
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">
              {formatDateTime(election.publishDate)}
            </h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">
              Results are visible from the latest published Supabase result snapshot.
            </p>
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-blue-100/68">
                <span>Turnout</span>
                <span>{election.turnout}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
                <motion.div
                  className="h-full rounded-full bg-cyan-200"
                  initial={{ width: 0 }}
                  animate={{ width: `${election.turnout}%` }}
                  transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <ResultPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Vote distribution
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Votes by position</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={election.charts.voteDistribution}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="votes" fill="#071832" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ResultPanel>

        <ResultPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Winner summary
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Position winners</h2>
          <div className="mt-6 grid gap-3">
            {election.positions.map((position) => (
              <WinnerBlock key={position.id} position={position} />
            ))}
          </div>
        </ResultPanel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <ResultPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Candidate ranking
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Top vote totals</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={election.charts.candidateRanking} layout="vertical" margin={{ left: 18 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                <XAxis allowDecimals={false} type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#64748b', fontSize: 11 }} width={110} />
                <Tooltip />
                <Bar dataKey="votes" fill="#0b2d63" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ResultPanel>

        <ResultPanel className="p-5 sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Turnout chart
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">Eligible voter context</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Pie
                  data={election.charts.turnoutChart}
                  dataKey="value"
                  innerRadius={70}
                  nameKey="name"
                  outerRadius={110}
                  paddingAngle={2}
                >
                  {election.charts.turnoutChart.map((entry, index) => (
                    <Cell fill={chartColors[index % chartColors.length]} key={entry.name} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ResultPanel>
      </section>

      <section className="space-y-6">
        {election.positions.map((position) => {
          const maxVotes = Math.max(...position.candidates.map((candidate) => candidate.votes));

          return (
            <ResultPanel className="overflow-hidden" key={position.id}>
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-5 sm:px-6">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
                  Position breakdown
                </p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">{position.title}</h2>
              </div>

              <div className="grid gap-6 p-5 sm:p-6 xl:grid-cols-[0.75fr_1.25fr]">
                <WinnerBlock position={position} />
                <div className="grid gap-3">
                  {[...position.candidates]
                    .sort((a, b) => b.votes - a.votes)
                    .map((candidate) => (
                      <CandidateResultRow
                        candidate={candidate}
                        key={candidate.id}
                        maxVotes={maxVotes}
                        reduceMotion={reduceMotion}
                      />
                    ))}
                </div>
              </div>
            </ResultPanel>
          );
        })}
      </section>
    </div>
  );
}
