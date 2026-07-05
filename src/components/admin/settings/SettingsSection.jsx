import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export default function SettingsSection({ children, description, title, className }) {
  return (
    <motion.section
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'overflow-hidden rounded-lg border border-white/70 bg-white/78 shadow-sm shadow-slate-200/70 backdrop-blur-2xl',
        className,
      )}
      initial={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.28 }}
    >
      <div className="border-b border-slate-100/80 bg-white/55 px-5 py-4 sm:px-6">
        <h2 className="text-lg font-black text-slate-950">{title}</h2>
        {description ? <p className="mt-1 text-sm font-medium leading-6 text-slate-500">{description}</p> : null}
      </div>
      <div className="grid gap-5 p-5 sm:p-6">{children}</div>
    </motion.section>
  );
}
