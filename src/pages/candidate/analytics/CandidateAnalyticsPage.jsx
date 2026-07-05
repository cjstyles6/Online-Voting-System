import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { ROUTES } from '@/constants/routes.js';
import { CandidateStatsCards } from '@/components/candidate/CandidateStatsCards.jsx';
import { CandidateAnalyticsCharts } from '@/components/candidate/charts/CandidateAnalyticsCharts.jsx';
import { useCandidateAnalytics } from '@/hooks/queries/useCandidateAnalytics.js';

export function CandidateAnalyticsPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateAnalytics();

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidate-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', stagger: 0.05 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion]);

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading candidate analytics...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Candidate analytics unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  const analyticsSummary = data?.analytics?.summary || [];
  const candidateAnalytics = data?.analytics?.charts || {};

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)] sm:p-8 lg:p-10">
        <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
          Candidate analytics
        </span>
        <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
          Understand published election performance.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
          Analytics are unlocked only when official result snapshots are published and visible through Supabase policies.
        </p>
      </section>

      {data?.analytics?.locked ? (
        <CandidateAccessState
          actionLabel="Back to Candidate Dashboard"
          actionTo={ROUTES.candidate.dashboard}
          title="Analytics locked"
          message="Official result analytics are hidden until a published result snapshot is available for your election."
        />
      ) : (
        <>
          <CandidateStatsCards stats={analyticsSummary} />
          <CandidateAnalyticsCharts data={candidateAnalytics} />
        </>
      )}
    </div>
  );
}
