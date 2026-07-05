import { motion } from 'framer-motion';
import AuditSeverityBadge from './AuditSeverityBadge';

export default function AuditLogCard({ log, onView }) {
  return (
    <motion.article
      layout
      className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/70">{log.actionType}</p>
          <h3 className="mt-2 text-base font-black text-slate-950">{log.action}</h3>
          <p className="mt-1 text-sm font-semibold text-slate-500">{log.entityType} / {log.electionTitle}</p>
        </div>
        <AuditSeverityBadge severity={log.severity} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Actor</p>
          <p className="mt-2 text-sm font-black text-slate-800">{log.actorName}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Time</p>
          <p className="mt-2 text-sm font-black text-slate-800">{new Date(log.timestamp).toLocaleDateString()}</p>
        </div>
      </div>

      <button className="mt-5 text-sm font-black text-[#0b2d63] transition hover:text-[#08204b]" onClick={() => onView?.(log)} type="button">
        View metadata
      </button>
    </motion.article>
  );
}
