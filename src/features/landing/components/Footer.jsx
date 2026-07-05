import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b1f4d] text-white shadow-sm">
            <ShieldCheck size={20} strokeWidth={2.2} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-950">Online Voting System</p>
            <p className="text-sm text-slate-500">Secure student election infrastructure.</p>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Built for transparent university elections, trusted participation, and accountable results.
        </p>
      </div>
    </footer>
  );
}

