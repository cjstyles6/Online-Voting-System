import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const DashboardCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  description,
  className 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-white/70 bg-white/78 p-6 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]',
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-500">{title}</h3>
        {Icon && (
          <div className="rounded-2xl bg-blue-50 p-2.5 text-[#0b2d63]">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      <div className="mb-2">
        <h2 className="text-3xl font-black tracking-tight text-slate-950">{value}</h2>
      </div>
      
      {(trend || description) && (
        <div className="flex items-center gap-2 text-sm mt-4">
          {trend && (
            <span className={cn(
              "flex items-center gap-1 font-medium px-2 py-0.5 rounded-full",
              trend === 'up' ? "text-emerald-700 bg-emerald-50" : 
              trend === 'down' ? "text-red-700 bg-red-50" : 
              "text-slate-700 bg-slate-50"
            )}>
              {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : 
               trend === 'down' ? <TrendingDown className="w-3 h-3" /> : 
               <Minus className="w-3 h-3" />}
              {trendValue}
            </span>
          )}
          {description && (
            <span className="text-slate-500">{description}</span>
          )}
        </div>
      )}
    </motion.div>
  );
};
