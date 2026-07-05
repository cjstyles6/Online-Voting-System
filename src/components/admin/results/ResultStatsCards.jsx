import { motion } from 'framer-motion';

export default function ResultStatsCards({ results = [] }) {
  const totalVotes = results.reduce((sum, result) => sum + result.totalVotes, 0);
  const averageTurnout = Math.round(results.reduce((sum, result) => sum + result.turnout, 0) / Math.max(results.length, 1));
  const published = results.filter((result) => result.resultStatus === 'Published').length;

  const stats = [
    { label: 'Result records', value: results.length, detail: 'completed cycles' },
    { label: 'Published results', value: published, detail: 'visible to stakeholders' },
    { label: 'Total votes', value: totalVotes.toLocaleString(), detail: 'counted ballots' },
    { label: 'Avg turnout', value: `${averageTurnout}%`, detail: 'across results' },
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
