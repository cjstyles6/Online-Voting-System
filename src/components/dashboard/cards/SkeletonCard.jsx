export function SkeletonCard({ className = '' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm ${className}`}>
      <div className="animate-pulse space-y-4">
        <div className="h-11 w-11 rounded-2xl bg-slate-200" />
        <div className="h-4 w-2/3 rounded-full bg-slate-200" />
        <div className="h-3 w-full rounded-full bg-slate-100" />
        <div className="h-3 w-4/5 rounded-full bg-slate-100" />
      </div>
    </div>
  );
}
