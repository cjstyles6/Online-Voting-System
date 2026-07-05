import { motion } from 'framer-motion';
import { ClipboardCheck, GraduationCap, Trophy, Vote } from 'lucide-react';

const steps = [
  {
    title: 'Create election',
    description: 'Admins configure positions, schedules, rules, and voting periods.',
    icon: ClipboardCheck,
  },
  {
    title: 'Verify students',
    description: 'Eligible students are approved before ballots become available.',
    icon: GraduationCap,
  },
  {
    title: 'Cast votes',
    description: 'Voters select approved candidates with duplicate voting protection.',
    icon: Vote,
  },
  {
    title: 'Publish results',
    description: 'Election totals are prepared for clear, transparent publication.',
    icon: Trophy,
  },
];

export function HowItWorksSection() {
  return (
    <section className="bg-slate-50 px-5 py-20 sm:px-6 lg:px-8" id="how-it-works">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">How it works</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">From setup to certified results</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              The workflow is designed for election officers who need structure, speed, and confidence.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.article
                  className="rounded-lg bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]"
                  initial={{ opacity: 0, y: 18 }}
                  key={step.title}
                  transition={{ delay: index * 0.06, duration: 0.45 }}
                  viewport={{ once: true, margin: '-80px' }}
                  whileInView={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0b1f4d] text-white">
                      <Icon size={21} />
                    </span>
                    <span className="text-sm font-bold text-slate-300">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{step.description}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

