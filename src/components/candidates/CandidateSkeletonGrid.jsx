export function CandidateSkeletonGrid() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm" key={item}>
          <div className="animate-pulse space-y-4">
            <div className="h-2 w-full rounded-full bg-slate-200" />
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-3xl bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 rounded-full bg-slate-100" />
                <div className="h-5 w-36 rounded-full bg-slate-200" />
                <div className="h-4 w-28 rounded-full bg-slate-100" />
              </div>
            </div>
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-11 rounded-2xl bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
