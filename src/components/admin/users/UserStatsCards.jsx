import { motion } from 'framer-motion';

export default function UserStatsCards({ users = [], statistics }) {
  const stats = [
    { label: 'Total users', value: statistics?.totalUsers ?? users.length, detail: 'all accounts' },
    { label: 'Total students', value: statistics?.totalStudents ?? users.filter((user) => user.roles.includes('Student')).length, detail: 'student role' },
    { label: 'Total candidates', value: statistics?.totalCandidates ?? users.filter((user) => user.roles.includes('Candidate')).length, detail: 'candidate role' },
    { label: 'Total admins', value: statistics?.totalAdmins ?? users.filter((user) => user.roles.includes('Admin')).length, detail: 'privileged' },
    { label: 'Verified students', value: statistics?.verifiedStudents ?? users.filter((user) => user.roles.includes('Student') && user.verificationStatus === 'Verified').length, detail: 'eligible voters' },
    { label: 'Pending verifications', value: statistics?.pendingVerifications ?? users.filter((user) => user.verificationStatus === 'Pending').length, detail: 'needs review' },
    { label: 'Suspended users', value: statistics?.suspendedUsers ?? users.filter((user) => user.accountStatus === 'Suspended').length, detail: 'restricted' },
    { label: 'Active users', value: statistics?.activeUsers ?? users.filter((user) => user.accountStatus === 'Active').length, detail: 'enabled accounts' },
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
