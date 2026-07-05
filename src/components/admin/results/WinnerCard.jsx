import { motion } from 'framer-motion';

export default function WinnerCard({ position }) {
  return (
    <motion.article
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl"
      initial={{ opacity: 0, y: 12 }}
    >
      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/70">{position.title}</p>
      <h3 className="mt-3 text-xl font-black text-slate-950">{position.winner.name}</h3>
      <p className="mt-1 text-sm font-semibold text-slate-500">{position.winner.department}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Votes</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{position.winner.votes.toLocaleString()}</p>
        </div>
        <div className="rounded-lg bg-blue-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Share</p>
          <p className="mt-2 text-2xl font-black text-[#0b2d63]">{position.winner.percentage}%</p>
        </div>
      </div>
    </motion.article>
  );
}
