import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const toneClasses = {
  blue: 'from-blue-600 to-cyan-400 text-blue-700 bg-blue-50',
  emerald: 'from-emerald-500 to-teal-300 text-emerald-700 bg-emerald-50',
  amber: 'from-amber-500 to-orange-300 text-amber-700 bg-amber-50',
  violet: 'from-violet-500 to-indigo-300 text-violet-700 bg-violet-50',
};

export function StatCard({ icon: Icon, label, value, helper, tone = 'blue' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      return undefined;
    }

    let frameId;
    const duration = 800;
    const startedAt = performance.now();

    const tick = (time) => {
      const progress = Math.min((time - startedAt) / duration, 1);
      setDisplayValue(Math.round(value * progress));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [reduceMotion, value]);

  return (
    <motion.article
      className="dashboard-reveal group overflow-hidden rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)]"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${toneClasses[tone]?.split(' ').slice(2).join(' ') || toneClasses.blue}`}
        >
          <Icon size={22} />
        </span>
        <span
          className={`h-10 w-20 rounded-full bg-gradient-to-r opacity-16 blur-xl ${toneClasses[tone]?.split(' ').slice(0, 2).join(' ') || 'from-blue-600 to-cyan-400'}`}
        />
      </div>

      <p className="mt-5 text-3xl font-black tracking-normal text-slate-950">{displayValue}</p>
      <h3 className="mt-1 text-sm font-black text-slate-800">{label}</h3>
      <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">{helper}</p>
    </motion.article>
  );
}
