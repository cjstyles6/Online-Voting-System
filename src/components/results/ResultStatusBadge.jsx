import { cn } from '@/utils/cn';

export function ResultStatusBadge({ status, className }) {
  const statusConfig = {
    'pending': { label: 'Pending', className: 'bg-slate-100 text-slate-700 border-slate-200' },
    'counting': { label: 'Counting', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    'published': { label: 'Published', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    'archived': { label: 'Archived', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  };

  const config = statusConfig[status] || statusConfig['pending'];

  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium border', config.className, className)}>
      {config.label}
    </span>
  );
}
