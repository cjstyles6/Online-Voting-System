import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export const SectionCard = ({ title, description, children, className, action, contentClassName }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={cn(
        'overflow-hidden rounded-2xl border border-white/70 bg-white/78 shadow-sm shadow-slate-200/70 backdrop-blur-2xl',
        className
      )}
    >
      {(title || description) && (
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100/80 bg-white/55 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            {title && <h3 className="text-lg font-black text-slate-950">{title}</h3>}
            {description && <p className="mt-1 text-sm font-medium text-slate-500">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn('p-6', contentClassName)}>
        {children}
      </div>
    </motion.div>
  );
};
