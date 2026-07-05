import React from 'react';
import { cn } from '@/utils/cn';

const statusConfig = {
  Draft: { bg: 'bg-gray-100/50', border: 'border-gray-200', text: 'text-gray-700', dot: 'bg-gray-500' },
  Scheduled: { bg: 'bg-sky-100/50', border: 'border-sky-200', text: 'text-sky-700', dot: 'bg-sky-500' },
  Active: { bg: 'bg-emerald-100/50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  Paused: { bg: 'bg-amber-100/50', border: 'border-amber-200', text: 'text-amber-700', dot: 'bg-amber-500' },
  Completed: { bg: 'bg-indigo-100/50', border: 'border-indigo-200', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  Archived: { bg: 'bg-slate-100/70', border: 'border-slate-200', text: 'text-slate-700', dot: 'bg-slate-500' },
  Cancelled: { bg: 'bg-red-100/50', border: 'border-red-200', text: 'text-red-700', dot: 'bg-red-500' },
};

export default function ElectionStatusBadge({ status, className }) {
  const config = statusConfig[status] || statusConfig.Draft;
  
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-black backdrop-blur-sm',
      config.bg, config.border, config.text, className
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {status}
    </span>
  );
}
