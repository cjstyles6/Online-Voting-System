import { Link } from 'react-router-dom';
import { ArrowRight, Vote } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

const guideStats = [
  { label: 'Guide sections', value: '6' },
  { label: 'Election roles', value: '3' },
  { label: 'Process steps', value: '7' },
];

const checkpoints = [
  { label: 'Registration', state: 'Complete' },
  { label: 'Applications', state: 'Review' },
  { label: 'Voting window', state: 'Active' },
];

export function GuideHeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#071832] text-white">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#071832_0%,#0b1f4d_52%,#103b7a_100%)]" />
      <div
        className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40"
        data-parallax="24"
      />

      <div className="relative mx-auto flex min-h-[92vh] w-full max-w-7xl flex-col px-5 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between" data-hero-item>
          <Link className="flex items-center gap-3" to={ROUTES.home}>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0b1f4d] shadow-lg shadow-blue-950/20">
              <Vote size={21} strokeWidth={2.3} />
            </span>
            <span className="text-sm font-semibold tracking-wide sm:text-base">Online Voting System</span>
          </Link>

          <Link
            className="hidden rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15 sm:inline-flex"
            to={ROUTES.home}
          >
            Back Home
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[0.98fr_1.02fr] lg:py-20">
          <div>
            <div
              className="inline-flex rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm font-medium text-blue-50 backdrop-blur"
              data-hero-item
            >
              University election guide
            </div>

            <h1
              className="mt-7 max-w-4xl text-5xl font-bold leading-[1.03] text-white sm:text-6xl lg:text-7xl"
              data-hero-item
            >
              Election Guide
            </h1>

            <p
              className="mt-6 max-w-2xl text-2xl font-semibold leading-tight text-blue-100 sm:text-3xl"
              data-hero-item
            >
              A clear operating playbook for secure, transparent campus elections.
            </p>

            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-50/85 sm:text-lg" data-hero-item>
              Follow the complete journey for students, candidates, and administrators from verification to result
              publication, with every step designed around confidence and accountability.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row" data-hero-item>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-[#0b1f4d] shadow-xl shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
                to={ROUTES.auth.login}
              >
                Get Started
                <ArrowRight size={18} />
              </Link>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"
                href="#timeline"
              >
                Read the Process
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-3" data-hero-item>
              {['Verified access', 'Role-based workflows', 'Auditable results'].map((badge) => (
                <span
                  className="inline-flex rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-blue-50 backdrop-blur"
                  key={badge}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="relative" data-hero-item>
            <div className="rounded-lg border border-white/15 bg-white p-4 text-slate-950 shadow-[0_30px_90px_rgba(0,0,0,0.28)] sm:p-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-sm font-semibold text-slate-500">Election Operations Brief</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-950">Student Union Election</h2>
                </div>
                <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Ready</span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {guideStats.map((stat) => (
                  <div className="rounded-lg bg-slate-50 p-4 shadow-sm" key={stat.label}>
                    <p className="text-2xl font-bold text-slate-950">{stat.value}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-lg bg-[#0b1f4d] p-5 text-white">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-blue-100">Integrity posture</p>
                    <p className="mt-1 text-3xl font-bold">Verified</p>
                  </div>
                  <span className="rounded-lg bg-white/10 px-3 py-2 text-sm font-bold text-blue-50">A+</span>
                </div>
                <div className="mt-5 grid gap-2">
                  {checkpoints.map((item) => (
                    <div
                      className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-3"
                      key={item.label}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <span className="text-xs font-bold text-blue-100">{item.state}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-sm font-bold text-slate-950">For voters</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Review candidates, vote once, confirm securely.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-sm font-bold text-slate-950">For admins</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Approve records, monitor turnout, publish results.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
