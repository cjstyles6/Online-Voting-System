import React from 'react';
import { cn } from '@/utils/cn';

export const SkeletonLoader = ({ variant = 'card', className }) => {
  const baseClasses = "animate-pulse bg-slate-200/60 rounded-xl";
  
  if (variant === 'card') {
    return (
      <div className={cn("rounded-2xl border border-white/70 bg-white/78 p-6 shadow-sm backdrop-blur-xl", className)}>
        <div className="flex justify-between items-start mb-4">
          <div className={cn(baseClasses, "w-1/3 h-5")} />
          <div className={cn(baseClasses, "w-10 h-10 rounded-lg")} />
        </div>
        <div className={cn(baseClasses, "w-1/2 h-8 mb-4 mt-2")} />
        <div className={cn(baseClasses, "w-2/3 h-4 mt-4")} />
      </div>
    );
  }

  if (variant === 'row') {
    return (
      <div className={cn("w-full py-4 flex items-center gap-4", className)}>
        <div className={cn(baseClasses, "w-10 h-10 rounded-full")} />
        <div className="flex-1 space-y-2">
          <div className={cn(baseClasses, "w-1/3 h-4")} />
          <div className={cn(baseClasses, "w-1/4 h-3")} />
        </div>
        <div className={cn(baseClasses, "w-24 h-8 rounded-lg")} />
      </div>
    );
  }

  if (variant === 'avatar') {
    return <div className={cn(baseClasses, "w-12 h-12 rounded-full", className)} />;
  }

  if (variant === 'table') {
    return (
      <div className={cn('space-y-3 rounded-2xl border border-white/70 bg-white/78 p-4 shadow-sm backdrop-blur-xl', className)}>
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="grid grid-cols-[2fr_1fr_1fr_auto] items-center gap-4" key={index}>
            <div className={cn(baseClasses, 'h-5')} />
            <div className={cn(baseClasses, 'h-5')} />
            <div className={cn(baseClasses, 'h-5')} />
            <div className={cn(baseClasses, 'h-9 w-20')} />
          </div>
        ))}
      </div>
    );
  }

  // default block
  return <div className={cn(baseClasses, "w-full h-full min-h-[20px]", className)} />;
};
