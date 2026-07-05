import { stats } from '@/data/landingData.js';

export function StatsSection() {
  return (
    <section className="relative bg-white px-5 py-20 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div data-reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Election trust</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">
              A premium command layer for credible student elections.
            </h2>
          </div>
          <p className="text-base leading-7 text-slate-600" data-reveal>
            Preview the kind of operational clarity election committees need: verified participation, ballot integrity,
            role-specific access, and transparent activity records.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <article
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_28px_80px_rgba(15,23,42,0.13)]"
              data-reveal
              key={item.label}
            >
              <p
                className="text-4xl font-bold text-[#0b1f4d]"
                data-counter={item.value}
                data-decimals={Number.isInteger(item.value) ? 0 : 1}
                data-suffix={item.suffix}
              >
                0{item.suffix}
              </p>
              <h3 className="mt-5 text-base font-bold text-slate-950">{item.label}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

