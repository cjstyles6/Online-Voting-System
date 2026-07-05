import { cn } from '@/utils/cn';

const statusStyles = {
  Verified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
  Suspended: 'border-red-200 bg-red-50 text-red-700',
  Active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Inactive: 'border-slate-200 bg-slate-50 text-slate-700',
};

export default function UserStatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-black',
        statusStyles[status] || statusStyles.Inactive,
        className,
      )}
    >
      {status}
    </span>
  );
}
