import { adminGuideItems } from '@/data/electionGuideData.js';

export function AdminGuideSection() {
  return (
    <section className="bg-white px-5 py-24 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <div data-reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Admin guide</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Control the full election lifecycle.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Admins manage the structure, timing, approval workflow, and official result publication.
          </p>

          <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.07)]">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-bold text-slate-950">Live operations</p>
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Dashboard</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {['Turnout', 'Approvals', 'Results'].map((label, index) => (
                <div className="rounded-lg bg-white p-4" key={label}>
                  <p className="text-2xl font-bold text-slate-950">{['72%', '18', 'Ready'][index]}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {adminGuideItems.map((item, index) => {
            return (
              <article
                className="rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-0.5 hover:bg-white"
                data-reveal
                key={item.title}
              >
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                  Admin {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
