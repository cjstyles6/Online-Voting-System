import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export const PageHeader = ({ title, description, eyebrow, action, meta, className }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end', className)}
    >
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">{eyebrow}</p>
        )}
        <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-3xl text-sm font-medium leading-6 text-slate-500 md:text-base">{description}</p>
        )}
        {meta}
      </div>
      {action && (
        <div className="flex shrink-0 items-center gap-2">
          {action}
        </div>
      )}
    </motion.div>
  );
};
