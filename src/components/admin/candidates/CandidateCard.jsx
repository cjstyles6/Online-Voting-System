import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CandidateActionMenu from './CandidateActionMenu';
import CandidateStatusBadge from './CandidateStatusBadge';

export default function CandidateCard({ candidate, onAction }) {
  return (
    <motion.article
      layout
      className="group overflow-hidden rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]"
    >
      <div className="flex items-start justify-between gap-4">
        <Link className="flex min-w-0 items-center gap-4" to={`/admin/candidates/${candidate.id}`}>
          <img
            alt={candidate.fullName}
            className="h-14 w-14 rounded-lg object-cover shadow-sm"
            src={candidate.imageUrl}
          />
          <div className="min-w-0">
            <h3 className="truncate text-base font-black text-slate-950">{candidate.fullName}</h3>
            <p className="mt-1 text-sm font-bold text-[#0b2d63]">{candidate.position}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {candidate.department} / {candidate.level} Level
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">{candidate.studentNumber || 'No student number'}</p>
          </div>
        </Link>
        <CandidateActionMenu candidate={candidate} onAction={onAction} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <CandidateStatusBadge status={candidate.status} />
        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-black text-slate-600">
          {candidate.priority} priority
        </span>
      </div>

      <p className="mt-4 line-clamp-3 text-sm font-medium leading-6 text-slate-600">{candidate.manifesto}</p>
      {candidate.rejectionReason ? (
        <p className="mt-3 line-clamp-2 rounded-lg bg-red-50 p-3 text-xs font-bold leading-5 text-red-700">
          {candidate.rejectionReason}
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Election</p>
          <p className="mt-2 line-clamp-2 text-sm font-black text-slate-800">{candidate.election}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Submitted</p>
          <p className="mt-2 text-sm font-black text-slate-800">
            {new Date(candidate.submittedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
