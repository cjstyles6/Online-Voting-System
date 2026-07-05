import { securityItems } from '@/data/electionGuideData.js';

export function SecuritySection() {
  return (
    <section className="relative bg-[#071832] px-5 py-24 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] opacity-35" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-end">
          <div className="max-w-3xl" data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">Security and transparency</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Built around confidence, accountability, and clarity.
            </h2>
          </div>
          <p className="text-base leading-7 text-blue-50/75" data-reveal>
            The guide keeps security visible at every stage: eligibility checks before access, protected ballot
            submission during voting, and controlled publication when polls close.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {securityItems.map((item, index) => {
            return (
              <article
                className="rounded-lg border border-white/12 bg-white/[0.08] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.12]"
                data-reveal
                key={item.title}
              >
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100/70">
                  Control {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-6 text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-blue-50/72">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
