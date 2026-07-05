import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, GraduationCap } from 'lucide-react';
import { CandidateStatusBadge } from './CandidateStatusBadge.jsx';
import { ROUTES } from '@/constants/routes.js';

export function CandidateCard({ candidate, viewMode = 'grid' }) {
  return (
    <motion.article
      className={`candidate-reveal overflow-hidden rounded-2xl border border-white/80 bg-white/86 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)] ${
        viewMode === 'list' ? 'p-4 sm:p-5' : 'p-5'
      }`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className={`h-1.5 rounded-full bg-gradient-to-r ${candidate.gradient}`} />
      <div className={`mt-5 gap-5 ${viewMode === 'list' ? 'grid lg:grid-cols-[auto_1fr_auto]' : ''}`}>
        <div className="flex items-center gap-4">
          <span
            className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br ${candidate.gradient} text-xl font-black text-white shadow-lg shadow-blue-950/15`}
          >
            {candidate.initials}
          </span>
          <div className="min-w-0">
            <CandidateStatusBadge status={candidate.status} />
            <h3 className="mt-3 truncate text-xl font-black text-slate-950">{candidate.fullName}</h3>
            <p className="mt-1 text-sm font-bold text-[#0b2d63]">{candidate.position}</p>
          </div>
        </div>

        <div className={viewMode === 'list' ? '' : 'mt-5'}>
          <p className="text-sm leading-6 text-slate-500">{candidate.slogan}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-3">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <GraduationCap size={15} />
                Department
              </span>
              <p className="mt-2 text-sm font-black text-slate-950">{candidate.department}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <BarChart3 size={15} />
                Popularity
              </span>
              <p className="mt-2 text-sm font-black text-slate-950">{candidate.popularity}% placeholder</p>
            </div>
          </div>
        </div>

        <Link
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0b2d63] px-4 py-3 text-sm font-black text-white transition hover:bg-[#103b7a] lg:mt-0 lg:self-end"
          to={ROUTES.student.candidateDetails(candidate.id)}
        >
          View Profile
          <ArrowRight size={17} />
        </Link>
      </div>
    </motion.article>
  );
}
