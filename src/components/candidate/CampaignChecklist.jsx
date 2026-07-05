import { CheckCircle2, Circle } from 'lucide-react';

export function CampaignChecklist({ items = [] }) {
  const completed = items.filter((item) => item.complete).length;
  const percentage = Math.round((completed / items.length) * 100);

  return (
    <article className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
            Campaign checklist
          </p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{completed} of {items.length} complete</h2>
        </div>
        <span className="rounded-lg bg-[#0b2d63] px-3 py-2 text-sm font-black text-white">{percentage}%</span>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-gradient-to-r from-[#0b2d63] to-cyan-300" style={{ width: `${percentage}%` }} />
      </div>

      <div className="mt-5 space-y-3">
        {items.map((item) => {
          const Icon = item.complete ? CheckCircle2 : Circle;

          return (
            <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4" key={item.id}>
              <Icon className={item.complete ? 'text-emerald-600' : 'text-slate-300'} size={20} />
              <div>
                <p className="text-sm font-black text-slate-900">{item.label}</p>
                <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{item.helper}</p>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
