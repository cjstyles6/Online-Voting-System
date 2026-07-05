import React from 'react';
import { cn } from '@/utils/cn';

const statusConfig = {
  active: {
    base: "bg-emerald-50 text-emerald-700 border-emerald-200/50",
    dot: "bg-emerald-500"
  },
  pending: {
    base: "bg-amber-50 text-amber-700 border-amber-200/50",
    dot: "bg-amber-500"
  },
  completed: {
    base: "bg-blue-50 text-blue-700 border-blue-200/50",
    dot: "bg-blue-500"
  },
  inactive: {
    base: "bg-slate-50 text-slate-700 border-slate-200/50",
    dot: "bg-slate-500"
  },
  draft: {
    base: "bg-slate-50 text-slate-700 border-slate-200/50",
    dot: "bg-slate-500"
  },
  error: {
    base: "bg-red-50 text-red-700 border-red-200/50",
    dot: "bg-red-500"
  },
  danger: {
    base: "bg-red-50 text-red-700 border-red-200/50",
    dot: "bg-red-500"
  },
  published: {
    base: "bg-cyan-50 text-cyan-700 border-cyan-200/50",
    dot: "bg-cyan-500"
  }
};

export const StatusBadge = ({ status = 'active', className, showDot = true }) => {
  const normalizedStatus = status.toLowerCase();
  const config = statusConfig[normalizedStatus] || statusConfig.inactive;

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-black backdrop-blur-sm",
      config.base,
      className
    )}>
      {showDot && <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.dot)} />}
      <span className="capitalize">{status}</span>
    </span>
  );
};
