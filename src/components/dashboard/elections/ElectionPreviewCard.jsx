import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, UsersRound, Vote } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

function getTimeLeft(endsAt) {
  const target = new Date(endsAt).getTime();
  const diff = Math.max(target - Date.now(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  return `${hours}h left`;
}

export function ElectionPreviewCard({ election }) {
  const isActive = election.status === 'Active';

  return (
    <article className="dashboard-reveal group overflow-hidden rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)]">
      <div className={`h-1.5 rounded-full bg-gradient-to-r ${election.accent}`} />

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <span
            className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${
              isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-[#0b2d63]'
            }`}
          >
            {election.status}
          </span>
          <h3 className="mt-3 text-lg font-black leading-tight text-slate-950">{election.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">{election.subtitle}</p>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0b2d63]/8 text-[#0b2d63]">
          <Vote size={21} />
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <CalendarClock size={15} />
            Countdown
          </span>
          <p className="mt-2 text-base font-black text-slate-950">{getTimeLeft(election.endsAt)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3">
          <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <UsersRound size={15} />
            Positions
          </span>
          <p className="mt-2 text-base font-black text-slate-950">
            {election.votesCast}/{election.positions}
          </p>
        </div>
      </div>

      <Link
        className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black transition ${
          isActive
            ? 'bg-[#0b2d63] text-white hover:-translate-y-0.5 hover:bg-[#0f3a7c]'
            : 'border border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]'
        }`}
        to={ROUTES.student.electionDetails(election.id)}
      >
        {isActive ? 'View Election' : 'View Schedule'}
        <ArrowRight size={17} />
      </Link>
    </article>
  );
}
