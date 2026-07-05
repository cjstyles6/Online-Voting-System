import { motion } from 'framer-motion';
import { ShieldCheck, UserRoundCheck, UsersRound } from 'lucide-react';

const roles = [
  {
    title: 'Admin',
    description: 'Manage elections, positions, approvals, settings, results, and audit oversight.',
    icon: ShieldCheck,
  },
  {
    title: 'Student/Voter',
    description: 'Verify eligibility, view active elections, and cast secure votes per position.',
    icon: UsersRound,
  },
  {
    title: 'Candidate',
    description: 'Submit campaign profile, manifesto, image, and position application for approval.',
    icon: UserRoundCheck,
  },
];

export function RolesSection() {
  return (
    <section className="bg-white px-5 py-20 sm:px-6 lg:px-8" id="roles">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Role experiences</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">Designed around every election participant</h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {roles.map((role, index) => {
            const Icon = role.icon;

            return (
              <motion.article
                className="rounded-lg border border-slate-200 bg-white p-7 text-center shadow-[0_18px_50px_rgba(15,23,42,0.08)]"
                initial={{ opacity: 0, y: 18 }}
                key={role.title}
                transition={{ delay: index * 0.07, duration: 0.45 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Icon size={27} strokeWidth={2.2} />
                </span>
                <h3 className="mt-6 text-xl font-bold text-slate-950">{role.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{role.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

