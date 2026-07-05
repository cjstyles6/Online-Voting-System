const statusStyles = {
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  submitted: 'border-blue-200 bg-blue-50 text-blue-700',
  under_review: 'border-amber-200 bg-amber-50 text-amber-700',
  rejected: 'border-red-200 bg-red-50 text-red-700',
  draft: 'border-slate-200 bg-slate-50 text-slate-600',
};

function formatStatus(status = 'draft') {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function CandidateStatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${
        statusStyles[status] || statusStyles.draft
      } ${className}`}
    >
      {formatStatus(status)}
    </span>
  );
}
