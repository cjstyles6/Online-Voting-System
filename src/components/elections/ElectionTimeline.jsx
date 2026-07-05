import { motion } from 'framer-motion';
import { FileText, Megaphone, Trophy, Vote } from 'lucide-react';

const fallbackIconMap = {
  campaign: Megaphone,
  nomination: FileText,
  results: Trophy,
  voting: Vote,
};

export function ElectionTimeline({ steps = [] }) {
  const hasSteps = steps.length > 0;

  return (
    <section className="election-reveal rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Election timeline</p>
        <h2 className="mt-2 text-xl font-black text-slate-950">Process from registration to results</h2>
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-5">
        {hasSteps ? steps.map((step, index) => {
          const Icon = step.icon || fallbackIconMap[step.eventType] || FileText;

          return (
            <motion.article
              className="relative rounded-2xl bg-slate-50 p-4"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.45 }}
              viewport={{ once: true }}
              key={step.id}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0b2d63] text-white">
                <Icon size={19} />
              </span>
              <p className="mt-4 text-sm font-black text-slate-950">{step.title}</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">{step.description}</p>
            </motion.article>
          );
        }) : (
          <div className="rounded-2xl bg-slate-50 p-4 text-sm font-black text-slate-600 lg:col-span-5">
            No election timeline events have been published yet.
          </div>
        )}
      </div>
    </section>
  );
}
