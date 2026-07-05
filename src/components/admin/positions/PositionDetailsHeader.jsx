import { Link } from 'react-router-dom';
import { Edit, ShieldCheck, Settings } from 'lucide-react';
import PositionStatusBadge from './PositionStatusBadge';

export default function PositionDetailsHeader({ election, position }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
      <div className="grid gap-7 p-6 sm:p-8 xl:grid-cols-[1fr_auto] xl:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <PositionStatusBadge isActive={position.isActive} className="bg-white text-[#0b2d63]" />
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-blue-100">
              <ShieldCheck size={14} />
              Position record
            </span>
          </div>

          <h1 className="mt-6 max-w-4xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            {position.title}
          </h1>
          <p className="mt-4 max-w-3xl text-sm font-medium leading-6 text-blue-50/76">{position.description}</p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-blue-50/82">
            <span className="rounded-full bg-white/10 px-3 py-1.5">{election?.title || 'Election'} </span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">{position.seats} seat(s)</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">Order {position.displayOrder}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/admin/elections/${position.electionId}/positions/${position.id}/edit`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-[#0b2d63] shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Link>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-white/15"
            type="button"
            aria-label="Position settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid border-t border-white/10 bg-white/[0.04] sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Slug', position.slug],
          ['Candidates', position.candidateCount],
          ['Max Candidates', position.maxCandidates],
          ['Voting Status', position.votingStatus],
        ].map(([label, value]) => (
          <div className="border-white/10 p-5 sm:border-r last:border-r-0" key={label}>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/55">{label}</p>
            <p className="mt-2 text-sm font-black text-white">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
