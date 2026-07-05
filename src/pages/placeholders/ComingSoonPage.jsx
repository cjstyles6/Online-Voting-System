import { Link } from 'react-router-dom';
import { ArrowLeft, Construction, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes.js';

export function ComingSoonPage({
  eyebrow = 'Coming soon',
  title = 'This page is not built yet.',
  description = 'The route is ready, but the feature will be implemented in a later phase.',
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#071832] px-5 py-16 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.28),transparent_36%),linear-gradient(135deg,#041127_0%,#071832_52%,#0b2d63_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:64px_64px] opacity-35" />

      <section className="relative w-full max-w-2xl rounded-2xl border border-white/12 bg-white/10 p-8 shadow-[0_30px_100px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0b1f4d]">
            <Construction size={24} />
          </span>
          <span className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-blue-50">
            {eyebrow}
          </span>
        </div>

        <h1 className="mt-8 text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 text-base leading-7 text-blue-50/78">{description}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#0b1f4d] transition hover:-translate-y-1 hover:bg-blue-50"
            to={ROUTES.home}
          >
            <ArrowLeft size={18} />
            Back to Landing
          </Link>
          <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-6 py-3 text-sm font-bold text-white">
            <ShieldCheck size={18} />
            Route is connected
          </span>
        </div>
      </section>
    </main>
  );
}

