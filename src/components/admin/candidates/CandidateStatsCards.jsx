import { motion } from 'framer-motion';

export default function CandidateStatsCards({ candidates = [], statistics }) {
  const stats = [
    { label: 'Total candidates', value: statistics?.total ?? candidates.length, detail: 'all applications' },
    { label: 'Pending approval', value: statistics?.pending ?? candidates.filter((item) => ['Submitted', 'Under Review'].includes(item.status)).length, detail: 'needs action' },
    { label: 'Approved', value: statistics?.approved ?? candidates.filter((item) => item.status === 'Approved').length, detail: 'ballot ready' },
    { label: 'Rejected', value: statistics?.rejected ?? candidates.filter((item) => item.status === 'Rejected').length, detail: 'not eligible' },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.article
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]"
          initial={{ opacity: 0, y: 12 }}
          key={stat.label}
          transition={{ duration: 0.28, delay: index * 0.04 }}
        >
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
          <p className="mt-4 text-3xl font-black tracking-tight text-slate-950">{stat.value}</p>
          <p className="mt-1 text-sm font-semibold text-slate-500">{stat.detail}</p>
        </motion.article>
      ))}
    </div>
  );
}
