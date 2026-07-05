import AuditSeverityBadge from './AuditSeverityBadge';

export default function AuditTimeline({ logs = [], onView }) {
  return (
    <div className="space-y-3">
      {logs.slice(0, 6).map((log) => (
        <button
          className="grid w-full gap-3 rounded-lg bg-slate-50 p-4 text-left transition hover:bg-blue-50/60 sm:grid-cols-[1fr_auto]"
          key={log.id}
          onClick={() => onView?.(log)}
          type="button"
        >
          <div>
            <p className="text-sm font-black text-slate-950">{log.action}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {log.actorName} / {new Date(log.timestamp).toLocaleString()}
            </p>
          </div>
          <AuditSeverityBadge severity={log.severity} />
        </button>
      ))}
    </div>
  );
}
