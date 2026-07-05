import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, BadgeCheck, Eye, MessageSquare, Sparkles, Target, Vote } from 'lucide-react';

const toneStyles = {
  blue: 'bg-[#0b2d63]/8 text-[#0b2d63]',
  cyan: 'bg-cyan-50 text-cyan-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
};

const iconMap = {
  Award,
  BadgeCheck,
  Eye,
  MessageSquare,
  Sparkles,
  Target,
  Vote,
};

function AnimatedValue({ value, prefix = '', suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      return undefined;
    }

    let frameId;
    const duration = 900;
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
    <span>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}

export function CandidateStatsCards({ stats = [] }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon || iconMap[stat.iconName] || Sparkles;

        return (
          <motion.article
            className="candidate-reveal rounded-lg border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            key={stat.id}
            transition={{ duration: 0.18 }}
            whileHover={{ y: -4 }}
          >
            <div className="flex items-start justify-between gap-4">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                  toneStyles[stat.tone] || toneStyles.blue
                }`}
              >
                <Icon size={22} />
              </span>
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">Live</span>
            </div>
            <p className="mt-5 text-3xl font-black text-slate-950">
              <AnimatedValue prefix={stat.prefix} suffix={stat.suffix} value={stat.value} />
            </p>
            <h3 className="mt-1 text-sm font-black text-slate-800">{stat.label}</h3>
            <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">{stat.helper}</p>
          </motion.article>
        );
      })}
    </section>
  );
}
