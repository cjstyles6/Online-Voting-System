const statusStyles = {
  draft: 'bg-slate-100 text-slate-700 ring-slate-200',
  scheduled: 'bg-blue-50 text-blue-700 ring-blue-100',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  paused: 'bg-amber-50 text-amber-700 ring-amber-100',
  completed: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
  archived: 'bg-slate-100 text-slate-500 ring-slate-200',
  cancelled: 'bg-red-50 text-red-700 ring-red-100',
};

function formatStatus(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function ElectionStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] ring-1 ${
        statusStyles[status] || statusStyles.draft
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}
