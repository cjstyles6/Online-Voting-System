import { UserX } from 'lucide-react';

export function CandidateEmptyState() {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center shadow-sm">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b2d63]/8 text-[#0b2d63]">
        <UserX size={24} />
      </span>
      <h3 className="mt-5 text-lg font-black text-slate-950">No candidates found</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        Try changing the search term, position, or department filters. Approved candidates will be
        grouped by position here.
      </p>
    </section>
  );
}
