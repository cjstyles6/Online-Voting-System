import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

export function CTASection() {
  return (
    <section className="relative bg-white px-5 py-24 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#071832] px-6 py-14 text-white shadow-[0_30px_100px_rgba(15,23,42,0.22)] sm:px-10 lg:px-16">
        <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent opacity-60" />
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div data-reveal>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-50">
              <ShieldCheck size={17} />
              Ready for digital campus elections
            </div>
            <h2 className="mt-6 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
              Bring clarity, speed, and trust to student democracy.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-50/78">
              Start with a premium landing experience today, then connect authentication, dashboards, and Supabase
              election workflows when the platform is ready.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col" data-reveal>
            <Link
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#0b1f4d] shadow-xl shadow-blue-950/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-50"
              to={ROUTES.auth.login}
            >
              Get Started
              <ArrowRight className="transition group-hover:translate-x-1" size={18} />
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/15"
              to={ROUTES.guide}
            >
              View Election Guide
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

