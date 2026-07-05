import { candidateGuideItems } from '@/data/electionGuideData.js';

export function CandidateGuideSection() {
  return (
    <section className="relative bg-[#071832] px-5 py-24 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <div data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">Candidate guide</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Run a visible, approved campaign.
            </h2>
            <p className="mt-5 text-base leading-7 text-blue-50/78">
              Candidate workflows help students submit polished campaigns while giving administrators room to verify
              every profile before it reaches voters.
            </p>
            <div className="mt-8 rounded-lg border border-white/12 bg-white/[0.08] p-5 backdrop-blur-xl">
              <p className="text-sm font-bold text-white">Candidate readiness</p>
              <div className="mt-5 h-2 rounded-full bg-white/15">
                <div className="h-2 w-[75%] rounded-full bg-white" />
              </div>
              <p className="mt-3 text-sm text-blue-50/72">Application, manifesto, media, and approval checks.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {candidateGuideItems.map((item, index) => {
              return (
                <article
                  className="rounded-lg border border-white/12 bg-white/[0.08] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.12]"
                  data-reveal
                  key={item.title}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100/70">Checkpoint</span>
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100/70">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-7 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-blue-50/72">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
