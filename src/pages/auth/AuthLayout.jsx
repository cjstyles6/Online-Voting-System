import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Vote } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

const accessMetrics = [
  { label: 'Verified roles', value: '3' },
  { label: 'Access checks', value: 'Live' },
  { label: 'Audit state', value: 'Ready' },
];

export function AuthLayout() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071832] px-5 py-6 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#071832_0%,#0b1f4d_52%,#103b7a_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40" />

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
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

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[0.94fr_1.06fr] lg:py-12">
          <motion.section
            animate={{ opacity: 1, y: 0 }}
            className="hidden lg:block"
            initial={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
          >
          

            <h1 className="mt-7 max-w-2xl text-5xl font-bold leading-[1.04] tracking-tight xl:text-6xl">
              Access your election workspace with confidence.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-blue-50/82">
              One entry point for voters, candidates, and administrators, designed to feel calm, accountable, and
              ready for high-trust campus decisions.
            </p>

            <div className="mt-8 max-w-xl overflow-hidden rounded-lg border border-white/14 bg-white p-4 text-slate-950 shadow-[0_30px_100px_rgba(0,0,0,0.3)]">
              <div
                aria-label="University election meeting"
                className="relative min-h-72 overflow-hidden rounded-lg bg-cover bg-center"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg, rgba(7,24,50,0.04), rgba(7,24,50,0.9)), url('/voting-image.jpg'), linear-gradient(135deg,#eaf2ff,#0b2d63)",
                }}
              >
                <motion.div
                  animate={{ y: ['0%', '18%', '0%'] }}
                  className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/16 to-transparent"
                  transition={{ duration: 8, ease: 'easeInOut', repeat: Infinity }}
                />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="inline-flex rounded-lg border border-white/18 bg-white/15 px-3 py-2 text-sm font-bold text-white backdrop-blur">
                    Campus election board
                  </div>
                  <h2 className="mt-4 text-3xl font-bold leading-tight text-white">
                    From physical trust to digital confidence.
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-blue-50/82">
                    Structured authentication before any ballot, approval, or result can move forward.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {accessMetrics.map((metric) => (
                  <div className="rounded-lg bg-slate-50 p-4" key={metric.label}>
                    <p className="text-xl font-bold text-slate-950">{metric.value}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          <motion.section
            animate={{ opacity: 1, x: 0 }}
            className="mx-auto w-full max-w-xl"
            initial={{ opacity: 0, x: 28 }}
            transition={{ delay: 0.08, duration: 0.65, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.section>
        </div>
      </div>
    </main>
  );
}
