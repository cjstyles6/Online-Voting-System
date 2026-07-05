import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

export function CandidateAccessState({
  actionLabel = 'Go to Candidate Application',
  actionTo = ROUTES.student.applyCandidate,
  message,
  title = 'Candidate access unavailable',
}) {
  return (
    <section className="candidate-reveal rounded-lg border border-white/80 bg-white/88 p-8 text-center shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-[#0b2d63]/8 text-[#0b2d63]">
        <ShieldAlert size={26} />
      </div>
      <h1 className="mt-5 text-2xl font-black text-slate-950">{title}</h1>
      <p className="mx-auto mt-3 max-w-xl text-sm font-semibold leading-6 text-slate-500">
        {message || 'Apply and receive approval before using the candidate workspace.'}
      </p>
      <Link
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 text-sm font-black text-white transition hover:bg-[#0b2d63]"
        to={actionTo}
      >
        {actionLabel}
      </Link>
    </section>
  );
}
