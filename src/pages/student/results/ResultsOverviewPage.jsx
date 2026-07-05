import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes';
import { useStudentResults } from '@/hooks/queries/useStudentResults.js';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function ResultsOverviewPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const { data, error, isError, isLoading, refetch } = useStudentResults();
  const elections = data?.elections || [];
  const summary = data?.summary || { published: 0, totalVotes: 0, turnout: 0 };

  const filteredElections = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return elections;
    }

    return elections.filter(
      (election) =>
        election.title.toLowerCase().includes(query) ||
        election.status.toLowerCase().includes(query) ||
        String(election.publishDate).toLowerCase().includes(query),
    );
  }, [elections, search]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.results-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [filteredElections.length, reduceMotion]);

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="results-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Results archive
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Review published election outcomes with clear vote context.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Browse official results, turnout, winners, and position-level breakdowns after
                administrative publication.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{summary.published}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Published
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{summary.totalVotes.toLocaleString()}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Votes
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{elections[0]?.turnout ?? summary.turnout}%</p>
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
              Latest result
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">{elections[0]?.title || 'No published results yet'}</h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">
              Published {elections[0] ? formatDate(elections[0].publishDate) : 'after admin review'}
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="border-t border-white/14 pt-4">
                <p className="text-2xl font-black">{(elections[0]?.totalVotes || 0).toLocaleString()}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                  Votes
                </p>
              </div>
              <div className="border-t border-white/14 pt-4">
                <p className="text-2xl font-black">{elections[0]?.turnout}%</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                  Turnout
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="results-reveal rounded-lg border border-white/70 bg-white/88 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        {isError ? (
          <div className="mb-4">
            <Alert
              message={error?.message || 'Unable to load published results from Supabase.'}
              title="Results unavailable"
              type="error"
            />
            <button
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#071832] px-4 text-sm font-black text-white transition hover:bg-[#0b2d63]"
              onClick={() => refetch()}
              type="button"
            >
              Retry
            </button>
          </div>
        ) : null}
        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-slate-500">
          <Search size={17} />
          <input
            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search results by title, status, or date"
            value={search}
          />
        </label>
      </section>

      <section className="grid gap-4">
        {isLoading ? (
          [0, 1, 2].map((item) => (
            <div
              className="h-40 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
              key={item}
            />
          ))
        ) : filteredElections.length ? (
          filteredElections.map((election, index) => (
            <motion.article
              className="results-reveal rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_26px_80px_rgba(15,23,42,0.12)] sm:p-6"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              key={election.id}
              transition={{ delay: reduceMotion ? 0 : index * 0.04 }}
            >
              <div className="grid gap-5 lg:grid-cols-[1fr_260px_180px] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-emerald-700">
                      {election.status}
                    </span>
                    <span className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                      Published {formatDate(election.publishDate)}
                    </span>
                  </div>
                  <h2 className="mt-4 text-2xl font-black text-slate-950">{election.title}</h2>
                  {election.winnerPreview ? (
                    <p className="mt-2 text-sm font-bold text-slate-500">
                      Winner preview: {election.winnerPreview.name} for {election.winnerPreview.position}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                      Votes
                    </p>
                    <p className="mt-2 text-lg font-black text-slate-950">
                      {election.totalVotes.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                      Turnout
                    </p>
                    <p className="mt-2 text-lg font-black text-slate-950">{election.turnout}%</p>
                  </div>
                </div>

                <Link
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#071832] px-4 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
                  to={ROUTES.student.resultDetails(election.id)}
                >
                  View Results
                  <ArrowRight size={16} strokeWidth={2.4} />
                </Link>
              </div>
            </motion.article>
          ))
        ) : (
          <section className="rounded-lg border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-950">No results found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search
                ? 'Adjust the search term to view matching result publications.'
                : 'Published election results will appear here after administrative publication.'}
            </p>
          </section>
        )}
      </section>
    </div>
  );
}
