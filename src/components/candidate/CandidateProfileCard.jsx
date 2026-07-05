import { motion, useReducedMotion } from 'framer-motion';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { CandidateStatusBadge } from './CandidateStatusBadge.jsx';

export function CandidateProfileCard({ profile, preview }) {
  const reduceMotion = useReducedMotion();
  const data = { ...profile, ...preview };

  return (
    <article className="candidate-reveal overflow-hidden rounded-lg border border-white/80 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.1)] backdrop-blur-xl">
      <div className="h-28 bg-[#071832] bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.32),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.12),transparent_42%)]" />
      <div className="px-5 pb-5">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <motion.span
            animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
            className="flex h-24 w-24 items-center justify-center rounded-lg border-4 border-white bg-[#0b2d63] text-3xl font-black text-white shadow-xl"
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {profile.initials}
          </motion.span>
          <CandidateStatusBadge status={profile.status} />
        </div>

        <div className="mt-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#0b2d63]/55">
            Public profile preview
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">{profile.fullName}</h2>
          <p className="mt-1 text-sm font-bold text-slate-500">
            {profile.position} - {profile.department}
          </p>
          <p className="mt-4 rounded-lg bg-[#0b2d63]/6 p-4 text-sm font-bold leading-6 text-[#0b2d63]">
            "{data.slogan}"
          </p>
          <p className="mt-4 text-sm leading-7 text-slate-600">{data.bio}</p>
        </div>

        <div className="mt-5 grid gap-3 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <Mail size={16} className="text-[#0b2d63]" />
            {data.email}
          </span>
          <span className="flex items-center gap-2">
            <Phone size={16} className="text-[#0b2d63]" />
            {data.phone}
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#0b2d63]" />
            {profile.visibility}
          </span>
        </div>
      </div>
    </article>
  );
}
