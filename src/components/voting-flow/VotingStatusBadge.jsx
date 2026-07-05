import { cn } from '@/utils/cn';

export function VotingStatusBadge({ status, className }) {
  const statusConfig = {
    'not-started': { label: 'Upcoming', className: 'bg-slate-100 text-slate-700 border-slate-200' },
    'in-progress': { label: 'Active', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    'submitted': { label: 'Submitted', className: 'bg-blue-50 text-blue-700 border-blue-200' },
    'completed': { label: 'Completed', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  };

  const config = statusConfig[status] || statusConfig['not-started'];

  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium border', config.className, className)}>
      {config.label}
    </span>
  );
}
