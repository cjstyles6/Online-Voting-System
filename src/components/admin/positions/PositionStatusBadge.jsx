import { cn } from '@/utils/cn';

export default function PositionStatusBadge({ isActive = true, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-black backdrop-blur-sm',
        isActive
          ? 'border-emerald-200/70 bg-emerald-50 text-emerald-700'
          : 'border-slate-200/80 bg-slate-50 text-slate-600',
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', isActive ? 'bg-emerald-500' : 'bg-slate-400')} />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}
