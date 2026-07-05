import { motion } from 'framer-motion';
import { DatabaseZap, Fingerprint, LockKeyhole, ScrollText } from 'lucide-react';

const securityItems = [
  {
    title: 'Verified identity',
    description: 'Voting starts with approved student records and role-based access.',
    icon: Fingerprint,
  },
  {
    title: 'Duplicate prevention',
    description: 'The backend is prepared to enforce one vote per position per election.',
    icon: LockKeyhole,
  },
  {
    title: 'Audit visibility',
    description: 'Key administrative and election events are structured for review.',
    icon: ScrollText,
  },
  {
    title: 'Result readiness',
    description: 'Vote data is modeled for trustworthy aggregation and statistics.',
    icon: DatabaseZap,
  },
];

export function SecuritySection() {
  return (
    <section className="bg-[#071832] px-5 py-20 text-white sm:px-6 lg:px-8" id="security">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-200">Security foundation</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Trustworthy elections need more than a beautiful ballot</h2>
          <p className="mt-5 text-base leading-7 text-blue-50/80">
            The interface is designed to sit on top of verified students, immutable voting records, audit logs, and
            strict role boundaries.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {securityItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.article
                className="rounded-lg border border-white/10 bg-white/10 p-6 shadow-xl shadow-blue-950/20 backdrop-blur"
                initial={{ opacity: 0, y: 18 }}
                key={item.title}
                transition={{ delay: index * 0.06, duration: 0.45 }}
                viewport={{ once: true, margin: '-80px' }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#0b1f4d]">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-blue-50/75">{item.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

