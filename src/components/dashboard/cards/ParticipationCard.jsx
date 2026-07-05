import { CheckCircle2 } from 'lucide-react';

export function ParticipationCard({ status }) {
  return (
    <article className="dashboard-reveal overflow-hidden rounded-2xl border border-white/80 bg-[#0b2d63] p-5 text-white shadow-[0_24px_80px_rgba(11,45,99,0.22)]">
      <div className="absolute" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-100/70">Participation</p>
          <h3 className="mt-3 text-xl font-black">{status.title}</h3>
          <p className="mt-2 text-sm leading-6 text-blue-50/75">{status.summary}</p>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12">
          <CheckCircle2 size={22} />
        </span>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs font-bold text-blue-50/80">
          <span>{status.completedPositions} positions completed</span>
          <span>{status.totalPositions} total</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white"
            style={{ width: `${status.progress}%` }}
          />
        </div>
      </div>
    </article>
  );
}
