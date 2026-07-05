import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'border border-transparent bg-[#0b2d63] text-white shadow-lg shadow-blue-950/15 hover:bg-[#08204b]',
  secondary: 'border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm hover:bg-white',
  danger: 'border border-red-200 bg-red-50 text-red-600 shadow-sm hover:bg-red-100',
  ghost: 'border border-transparent bg-transparent text-slate-700 hover:bg-slate-100',
  glass: 'border border-white/70 bg-white/60 text-[#0b2d63] shadow-sm backdrop-blur-xl hover:bg-white/85',
};

export const AdminButton = React.forwardRef(({ 
  variant = 'primary', 
  children, 
  icon: Icon, 
  isLoading, 
  disabled, 
  className,
  type = 'button',
  ...props 
}, ref) => {
  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      disabled={disabled || isLoading}
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black transition duration-200',
        variants[variant],
        (disabled || isLoading) && "opacity-60 cursor-not-allowed",
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4" />
      ) : null}
      {children}
    </motion.button>
  );
});

AdminButton.displayName = 'AdminButton';
