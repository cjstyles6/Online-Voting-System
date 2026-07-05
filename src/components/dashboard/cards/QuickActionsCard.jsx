import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function QuickActionsCard({ actions = [] }) {
  return (
    <article className="dashboard-reveal rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Quick actions</p>
          <h3 className="mt-2 text-lg font-black text-slate-950">Continue your election tasks</h3>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-lg hover:shadow-blue-950/5"
              key={action.id}
              to={action.href}
            >
              <span className="flex items-center gap-3 text-sm font-black text-slate-800">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b2d63] text-white">
                  <Icon size={18} />
                </span>
                {action.label}
              </span>
              <ArrowUpRight className="text-slate-400 transition group-hover:text-[#0b2d63]" size={18} />
            </Link>
          );
        })}
      </div>
    </article>
  );
}
