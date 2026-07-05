import { studentGuideItems } from '@/data/electionGuideData.js';

export function StudentGuideSection() {
  return (
    <section className="bg-slate-50 px-5 py-24 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">How students vote</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              A simple path from login to confirmation.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600">
              Students get a focused ballot experience that removes confusion while keeping the decision process
              careful and deliberate.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {studentGuideItems.map((item, index) => {
                return (
                  <article
                    className="rounded-lg border border-slate-200 bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.07)]"
                    data-reveal
                    key={item.title}
                  >
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-4 text-lg font-bold tracking-tight">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_30px_100px_rgba(15,23,42,0.12)]" data-reveal>
            <div className="rounded-lg bg-[#071832] p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-blue-100">Sample ballot preview</p>
                  <h3 className="mt-2 text-2xl font-bold">President</h3>
                </div>
                <span className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-blue-50">1 of 4</span>
              </div>

              <div className="mt-5 space-y-3">
                {['Ada Nwachukwu', 'Daniel Okafor', 'Mariam Bello'].map((candidate, index) => (
                  <div
                    className={`flex items-center justify-between rounded-lg border p-4 ${
                      index === 1 ? 'border-white bg-white text-[#0b1f4d]' : 'border-white/10 bg-white/10 text-white'
                    }`}
                    key={candidate}
                  >
                    <div>
                      <p className="font-semibold">{candidate}</p>
                      <p className={`mt-1 text-xs ${index === 1 ? 'text-slate-500' : 'text-blue-100/75'}`}>
                        View manifesto
                      </p>
                    </div>
                    <span
                      className={`rounded-lg px-3 py-1 text-sm font-bold ${
                        index === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-white/10 text-white'
                      }`}
                    >
                      {index === 1 ? 'Selected' : 'View'}
                    </span>
                  </div>
                ))}
              </div>

              <button
                className="mt-5 min-h-12 w-full rounded-lg bg-white px-4 py-3 text-sm font-bold text-[#0b1f4d] transition hover:bg-blue-50"
                type="button"
              >
                Confirm Selection
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
