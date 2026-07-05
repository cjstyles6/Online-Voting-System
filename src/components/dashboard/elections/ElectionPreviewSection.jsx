import { ElectionPreviewCard } from './ElectionPreviewCard.jsx';

export function ElectionPreviewSection({ elections = [] }) {
  return (
    <section className="dashboard-reveal">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0b2d63]/60">
            Election preview
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-normal text-slate-950">
            Active and upcoming elections
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-6 text-slate-500">
          Mock election data is displayed for now. These cards are prepared for Supabase-powered
          election records later.
        </p>
      </div>

      {elections.length ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {elections.map((election) => (
            <ElectionPreviewCard election={election} key={election.id} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
          <p className="text-sm font-black text-slate-800">No elections available</p>
          <p className="mt-1 text-sm text-slate-500">Active elections will appear here.</p>
        </div>
      )}
    </section>
  );
}
