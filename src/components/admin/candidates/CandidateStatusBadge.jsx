import { cn } from '@/utils/cn';

const statusConfig = {
  Draft: 'border-slate-200 bg-slate-50 text-slate-700',
  Submitted: 'border-blue-200 bg-blue-50 text-blue-700',
  'Under Review': 'border-amber-200 bg-amber-50 text-amber-700',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
  Withdrawn: 'border-zinc-200 bg-zinc-50 text-zinc-700',
};

export default function CandidateStatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-black',
        statusConfig[status] || statusConfig.Draft,
        className,
      )}
    >
      {status}
    </span>
  );
}
