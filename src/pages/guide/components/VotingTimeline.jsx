import { timelineSteps } from '@/data/electionGuideData.js';

export function VotingTimeline() {
  return (
    <section className="bg-white px-5 py-24 text-slate-950 sm:px-6 lg:px-8" id="timeline">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.86fr_1.14fr]">
        <div className="lg:sticky lg:top-10 lg:self-start" data-reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Voting process timeline</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            From registration to trusted results.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Each stage has a clear owner, a visible outcome, and a controlled handoff into the next step of the
            election lifecycle.
          </p>
          <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.07)]">
            <p className="text-sm font-bold text-slate-950">Process standard</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Verify eligibility before voting opens, lock ballot choices during voting, and publish results only after
              the review workflow is complete.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute left-5 top-2 hidden h-[calc(100%-1rem)] w-px bg-slate-200 md:block" />
          <div className="space-y-4">
            {timelineSteps.map((step, index) => {
              return (
                <article className="relative grid gap-5 md:grid-cols-[2.75rem_1fr]" data-reveal key={step.title}>
                  <div className="z-10 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b1f4d] text-white shadow-lg shadow-blue-950/20">
                    <span className="text-sm font-bold">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-0.5 hover:bg-white">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                        Step {String(index + 1).padStart(2, '0')}
                      </p>
                      <span className="h-px flex-1 bg-slate-200" />
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight">{step.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{step.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
