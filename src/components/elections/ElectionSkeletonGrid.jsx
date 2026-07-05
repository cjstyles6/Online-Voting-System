export function ElectionSkeletonGrid() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm" key={item}>
          <div className="animate-pulse space-y-4">
            <div className="h-2 w-full rounded-full bg-slate-200" />
            <div className="flex gap-2">
              <div className="h-6 w-24 rounded-full bg-slate-100" />
              <div className="h-6 w-28 rounded-full bg-slate-100" />
            </div>
            <div className="h-5 w-4/5 rounded-full bg-slate-200" />
            <div className="h-4 w-2/3 rounded-full bg-slate-100" />
            <div className="h-20 rounded-2xl bg-slate-100" />
            <div className="h-11 rounded-2xl bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
