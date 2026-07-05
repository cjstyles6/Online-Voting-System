import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export const EmptyState = ({ icon: Icon, title, description, action, className }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/80 bg-white/58 p-10 text-center shadow-sm backdrop-blur-xl sm:p-12',
        className
      )}
    >
      {Icon && (
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-100 bg-white text-[#0b2d63] shadow-sm">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="mb-2 text-lg font-black text-slate-950">{title}</h3>
      <p className="mb-6 max-w-sm text-sm font-medium leading-6 text-slate-500">{description}</p>
      {action && (
        <div>{action}</div>
      )}
    </motion.div>
  );
};
