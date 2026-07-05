import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Vote } from 'lucide-react';
import PositionStatusBadge from './PositionStatusBadge';
import PositionActionMenu from './PositionActionMenu';

export default function PositionCard({ electionId, position }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="group overflow-hidden rounded-2xl border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <PositionStatusBadge isActive={position.isActive} />
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-black text-[#0b2d63]">
              Order {position.displayOrder}
            </span>
          </div>
          <h3 className="mt-4 truncate text-lg font-black text-slate-950">{position.title}</h3>
        </div>
        <PositionActionMenu electionId={electionId} position={position} />
      </div>

      <p className="mt-3 line-clamp-3 text-sm font-medium leading-6 text-slate-500">{position.description}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Seats</p>
          <p className="mt-2 text-xl font-black text-slate-950">{position.seats}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Max candidates</p>
          <p className="mt-2 text-xl font-black text-slate-950">{position.maxCandidates}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs font-black text-slate-500">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <Users size={13} />
          {position.candidateCount} candidates
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <Vote size={13} />
          {position.voteCount} votes
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <Users size={13} />
          {position.approvedCandidateCount} approved
        </span>
      </div>

      <Link
        to={`/admin/elections/${electionId}/positions/${position.id}`}
        className="mt-5 inline-flex items-center gap-2 text-sm font-black text-[#0b2d63] transition group-hover:gap-3"
      >
        View position
        <ArrowRight size={16} />
      </Link>
    </motion.article>
  );
}
