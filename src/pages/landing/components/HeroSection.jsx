import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden text-white"
      style={{ background: 'var(--gradient-hero)' }}
    >
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div
        className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full opacity-30 blur-3xl"
        style={{ background: 'var(--color-primary-glow)' }}
      />

      <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-semibold ring-1 ring-white/20 backdrop-blur-sm">
            UV
          </div>
          <span className="font-semibold tracking-tight">UniVote</span>
        </div>
        <div className="hidden items-center gap-8 text-sm text-white/80 md:flex">
          <a href="#features" className="transition-colors hover:text-white">Features</a>
          <a href="#how" className="transition-colors hover:text-white">How it works</a>
          <a href="#roles" className="transition-colors hover:text-white">Roles</a>
          <a href="#security" className="transition-colors hover:text-white">Security</a>
        </div>
        <Link
          to="/login"
          className="hidden rounded-full bg-white px-5 py-2 text-sm font-medium text-[oklch(0.25_0.09_264)] shadow-lg shadow-black/20 transition hover:scale-[1.03] md:inline-flex"
        >
          Sign in
        </Link>
      </nav>

      <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-16 md:pt-24">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            Secure digital elections for the modern university
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base text-white/75 md:text-lg">
            Online Voting System lets your campus run faster, transparent, and
            trustworthy student elections with end-to-end auditability and
            beautiful experiences for voters, candidates, and administrators.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[oklch(0.25_0.09_264)] shadow-xl shadow-black/30 transition hover:scale-[1.03]"
            >
              Get Started
            </Link>
            <Link
              to="/guide"
              className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              View Election Guide
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium uppercase tracking-[0.14em] text-white/55">
            <span>AES-256 encryption</span>
            <span>Tamper-proof ledger</span>
            <span>Verified student roll</span>
          </div>
        </motion.div>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4"
          initial={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.25, ease: 'easeOut' }}
        >
          {[
            { label: 'Ballots cast', value: '248K+' },
            { label: 'Universities', value: '120' },
            { label: 'Avg. turnout', value: '78%' },
            { label: 'Uptime', value: '99.99%' },
          ].map((stat, index) => (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white/95 p-5 text-left text-[oklch(0.18_0.05_260)] backdrop-blur"
                initial={{ opacity: 0, y: 12 }}
                key={stat.label}
                style={{ boxShadow: 'var(--shadow-card)' }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.08 }}
              >
                <div className="text-2xl font-semibold tracking-tight">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
