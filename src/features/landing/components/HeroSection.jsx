import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
  Vote,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

const stats = [
  { label: 'Verified voters', value: '4,820', icon: UsersRound },
  { label: 'Active positions', value: '12', icon: Vote },
  { label: 'Vote integrity', value: '99.9%', icon: ShieldCheck },
];

const trustBadges = ['Verified students', 'Encrypted sessions', 'Auditable actions'];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#071832] text-white">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#071832_0%,#0b1f4d_48%,#103b7a_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40" />

      <div className="relative mx-auto flex min-h-[92vh] w-full max-w-7xl flex-col px-5 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Link className="flex items-center gap-3" to={ROUTES.home}>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0b1f4d] shadow-lg shadow-blue-950/20">
              <Vote size={21} strokeWidth={2.3} />
            </span>
            <span className="text-sm font-semibold tracking-wide sm:text-base">Online Voting System</span>
          </Link>

          <Link
            className="hidden rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15 sm:inline-flex"
            to={ROUTES.guide}
          >
            Election Guide
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
          <div>
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm font-medium text-blue-50 backdrop-blur"
              initial={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.45 }}
            >
              <BadgeCheck size={16} />
              Trusted student election management
            </motion.div>

            <motion.h1
              animate={{ opacity: 1, y: 0 }}
              className="mt-7 max-w-4xl text-5xl font-bold leading-[1.03] text-white sm:text-6xl lg:text-7xl"
              initial={{ opacity: 0, y: 18 }}
              transition={{ delay: 0.08, duration: 0.5 }}
            >
              Online Voting System
            </motion.h1>

            <motion.p
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 max-w-2xl text-2xl font-semibold leading-tight text-blue-100 sm:text-3xl"
              initial={{ opacity: 0, y: 18 }}
              transition={{ delay: 0.16, duration: 0.5 }}
            >
              Secure digital student elections with faster voting, transparent results, and institutional trust.
            </motion.p>

            <motion.p
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 max-w-2xl text-base leading-7 text-blue-50/85 sm:text-lg"
              initial={{ opacity: 0, y: 18 }}
              transition={{ delay: 0.22, duration: 0.5 }}
            >
              Run university elections with verified voters, role-based access, candidate approvals, audit-ready
              activity, and a modern experience students can use confidently on any device.
            </motion.p>

            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
              initial={{ opacity: 0, y: 18 }}
              transition={{ delay: 0.28, duration: 0.5 }}
            >
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-[#0b1f4d] shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
                to={ROUTES.auth.login}
              >
                Get Started
                <ArrowRight size={18} />
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"
                to={ROUTES.guide}
              >
                View Election Guide
              </Link>
            </motion.div>

            <motion.div
              animate={{ opacity: 1 }}
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0 }}
              transition={{ delay: 0.38, duration: 0.5 }}
            >
              {trustBadges.map((badge) => (
                <span
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-blue-50 backdrop-blur"
                  key={badge}
                >
                  <CheckCircle2 size={15} />
                  {badge}
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="relative"
            initial={{ opacity: 0, x: 28 }}
            transition={{ delay: 0.2, duration: 0.58 }}
          >
            <div className="rounded-lg border border-white/15 bg-white p-4 text-slate-950 shadow-[0_30px_90px_rgba(0,0,0,0.28)] sm:p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="text-sm font-semibold text-slate-500">Election Control Preview</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-950">Student Union Election</h2>
                </div>
                <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Active</span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="rounded-lg bg-slate-50 p-4 shadow-sm" key={item.label}>
                      <Icon className="text-blue-700" size={20} />
                      <p className="mt-4 text-2xl font-bold text-slate-950">{item.value}</p>
                      <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-lg bg-[#0b1f4d] p-5 text-white">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-blue-100">Turnout progress</p>
                    <p className="mt-1 text-3xl font-bold">72%</p>
                  </div>
                  <BarChart3 size={42} className="text-blue-200" />
                </div>
                <div className="mt-5 h-2 rounded-full bg-white/15">
                  <div className="h-2 w-[72%] rounded-full bg-white" />
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <LockKeyhole size={20} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-950">Secure ballot</p>
                      <p className="text-xs text-slate-500">One vote per position</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <ShieldCheck size={20} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-950">Audit trail</p>
                      <p className="text-xs text-slate-500">Accountable actions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

