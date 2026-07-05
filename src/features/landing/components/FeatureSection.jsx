import { motion } from 'framer-motion';
import { BarChart3, CheckCircle2, Clock3, FileCheck2, ShieldCheck, UsersRound } from 'lucide-react';

const features = [
  {
    title: 'Verified voter access',
    description: 'Student eligibility checks keep participation limited to approved voters.',
    icon: FileCheck2,
  },
  {
    title: 'Position-based ballots',
    description: 'Every office is organized by election, candidate, and voting period.',
    icon: CheckCircle2,
  },
  {
    title: 'Real-time oversight',
    description: 'Election teams can monitor schedules, approvals, turnout, and activity.',
    icon: BarChart3,
  },
  {
    title: 'Role-aware workspaces',
    description: 'Admin, voter, and candidate experiences stay focused and permission-aware.',
    icon: UsersRound,
  },
  {
    title: 'Secure voting periods',
    description: 'Voting opens and closes according to strict election schedules.',
    icon: Clock3,
  },
  {
    title: 'Audit-ready records',
    description: 'Sensitive actions are prepared for traceability and administrative review.',
    icon: ShieldCheck,
  },
];

export function FeatureSection() {
  return (
    <section className="bg-white px-5 py-20 sm:px-6 lg:px-8" id="features">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Election platform</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">Built for academic election teams</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            A premium foundation for managing elections, candidates, voting, results, and institutional trust.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]"
                initial={{ opacity: 0, y: 18 }}
                key={feature.title}
                transition={{ delay: index * 0.05, duration: 0.45 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Icon size={22} strokeWidth={2.2} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-950">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

