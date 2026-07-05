import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import AuditSeverityBadge from '@/components/admin/audit-logs/AuditSeverityBadge';

export default function AuditDetailsModal({ log, onClose }) {
  return (
    <AnimatePresence>
      {log ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
        >
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-2xl rounded-lg border border-white/70 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(15,23,42,0.28)]"
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">Audit log details</p>
                <h2 className="mt-3 text-2xl font-black tracking-tight">{log.action}</h2>
                <p className="mt-2 text-sm font-semibold text-slate-500">{log.entityType} / {log.electionTitle}</p>
              </div>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-950" onClick={onClose} type="button">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <AuditSeverityBadge severity={log.severity} />
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-black text-[#0b2d63]">{log.actionType}</span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ['Actor', `${log.actorName} / ${log.actorRole}`],
                ['Entity type', log.entityType],
                ['Entity id', log.entityId || 'No entity id'],
                ['Election', log.electionTitle],
                ['Timestamp', new Date(log.timestamp).toLocaleString()],
                ['IP hash', log.ipAddress],
                ['User agent hash', log.device],
              ].map(([label, value]) => (
                <div className="rounded-lg bg-slate-50 p-4" key={label}>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
                  <p className="mt-2 text-sm font-black text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg bg-[#06152d] p-4 text-white">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/60">Metadata preview</p>
              <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-xs font-semibold leading-5 text-blue-50/82">
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
