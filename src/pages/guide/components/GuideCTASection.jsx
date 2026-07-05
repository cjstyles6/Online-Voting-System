import { Link } from 'react-router-dom';
import { ArrowRight, Vote } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

export function GuideCTASection() {
  return (
    <section className="bg-white px-5 py-24 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-lg bg-[#071832] p-8 text-white shadow-[0_30px_100px_rgba(15,23,42,0.22)] sm:p-12 lg:p-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center" data-reveal>
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-blue-50">
              <Vote size={17} />
              Ready to Participate?
            </div>
            <h2 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Start your secure campus election journey.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-blue-50/75">
              Sign in to access the election tools for your role and move through the process with confidence.
            </p>
          </div>

          <Link
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-[#0b1f4d] shadow-xl shadow-blue-950/20 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-50"
            to={ROUTES.auth.login}
          >
            Get Started
            <ArrowRight className="transition group-hover:translate-x-1" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
