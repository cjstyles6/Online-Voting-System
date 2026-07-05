import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarClock, CheckCircle2, UsersRound } from 'lucide-react';
import { ElectionCountdown } from '@/components/countdown/ElectionCountdown.jsx';
import { ElectionStatusBadge } from '@/components/status/ElectionStatusBadge.jsx';
import { ParticipationBadge } from '@/components/status/ParticipationBadge.jsx';
import { ROUTES } from '@/constants/routes.js';

function formatDate(date) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function ElectionCard({ election, viewMode = 'grid' }) {
  const progress = Math.round((election.votesCompleted / election.totalVotesRequired) * 100);
  const countdownTarget = election.status === 'scheduled' ? election.votingStartsAt : election.votingEndsAt;

  return (
    <motion.article
      className={`election-reveal group overflow-hidden rounded-2xl border border-white/80 bg-white/86 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)] ${
        viewMode === 'list' ? 'p-4 sm:p-5' : 'p-5'
      }`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className={`h-1.5 rounded-full bg-gradient-to-r ${election.accent}`} />

      <div className={`mt-5 gap-5 ${viewMode === 'list' ? 'grid lg:grid-cols-[1.4fr_0.9fr_auto]' : ''}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <ElectionStatusBadge status={election.status} />
            <ParticipationBadge state={election.participation} />
          </div>
          <h3 className="mt-4 text-xl font-black leading-tight text-slate-950">{election.title}</h3>
          <p className="mt-2 text-sm font-semibold text-slate-500">{election.academicSession} Academic Session</p>
        </div>

        <div className={viewMode === 'list' ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-1' : 'mt-5 grid gap-3'}>
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <CalendarClock size={15} />
              Voting period
            </p>
            <p className="mt-2 text-xs font-bold leading-5 text-slate-800">
              {formatDate(election.votingStartsAt)} - {formatDate(election.votingEndsAt)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <UsersRound size={15} />
              Positions
            </p>
            <p className="mt-2 text-sm font-black text-slate-950">
              {election.positionsCount} positions, {election.candidatesCount} candidates
            </p>
          </div>
        </div>

        <div className={viewMode === 'list' ? 'flex flex-col justify-between gap-4' : 'mt-5'}>
          <div className="rounded-2xl bg-blue-50 p-3">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#0b2d63]/60">
              {election.status === 'scheduled' ? 'Starts in' : 'Countdown'}
            </p>
            <div className="mt-1">
              <ElectionCountdown compact targetDate={countdownTarget} />
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={14} />
                Participation
              </span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-[#0b2d63] to-cyan-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <Link
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0b2d63] px-4 py-3 text-sm font-black text-white transition hover:bg-[#103b7a]"
            to={ROUTES.student.electionDetails(election.id)}
          >
            View Election
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
