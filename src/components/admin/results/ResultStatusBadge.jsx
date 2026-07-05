import { cn } from '@/utils/cn';

const statusConfig = {
  Published: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Unpublished: 'border-amber-200 bg-amber-50 text-amber-700',
  Archived: 'border-slate-200 bg-slate-50 text-slate-700',
  Completed: 'border-blue-200 bg-blue-50 text-blue-700',
  'Draft Preview': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'Live Preview': 'border-blue-200 bg-blue-50 text-blue-700',
};

export default function ResultStatusBadge({ status, className }) {
  return (
    <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-xs font-black', statusConfig[status] || statusConfig.Unpublished, className)}>
      {status}
    </span>
  );
}
