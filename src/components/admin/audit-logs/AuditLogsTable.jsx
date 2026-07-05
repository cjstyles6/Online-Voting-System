import { motion } from 'framer-motion';
import { FileSearch } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import AuditSeverityBadge from './AuditSeverityBadge';

export default function AuditLogsTable({ logs = [], onView }) {
  if (!logs.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={FileSearch}
          title="No audit logs found"
          description="Try a different search, category, actor, date, or severity filter."
        />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1120px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">Actor</th>
            <th className="px-5 py-4 font-black">Action</th>
            <th className="px-5 py-4 font-black">Entity</th>
            <th className="px-5 py-4 font-black">Election</th>
            <th className="px-5 py-4 font-black">Severity</th>
            <th className="px-5 py-4 font-black">Timestamp</th>
            <th className="px-5 py-4 text-right font-black">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {logs.map((log, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
              initial={{ opacity: 0, y: 10 }}
              key={log.id}
              transition={{ duration: 0.22, delay: index * 0.025 }}
            >
              <td className="px-5 py-4">
                <p className="font-black text-slate-950">{log.actorName}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{log.actorRole}</p>
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">{log.action}</td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">
                {log.entityType}
                <p className="mt-1 text-xs font-semibold text-slate-400">{log.entityId || 'No entity id'}</p>
              </td>
              <td className="px-5 py-4 text-sm font-bold text-[#0b2d63]">{log.electionTitle}</td>
              <td className="px-5 py-4"><AuditSeverityBadge severity={log.severity} /></td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">{new Date(log.timestamp).toLocaleString()}</td>
              <td className="px-5 py-4 text-right">
                <button className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-black text-slate-700 transition hover:bg-[#0b2d63] hover:text-white" onClick={() => onView?.(log)} type="button">
                  View metadata
                </button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
