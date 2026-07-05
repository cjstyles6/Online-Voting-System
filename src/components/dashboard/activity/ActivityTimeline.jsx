export function ActivityTimeline({ activities = [] }) {
  return (
    <article className="dashboard-reveal rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">
            Recent activity
          </p>
          <h3 className="mt-2 text-lg font-black text-slate-950">Your voting timeline</h3>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          const isLast = index === activities.length - 1;

          return (
            <div className="relative flex gap-4" key={activity.id}>
              {!isLast ? (
                <span className="absolute left-5 top-11 h-[calc(100%+0.25rem)] w-px bg-slate-200" />
              ) : null}
              <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b2d63] text-white shadow-lg shadow-blue-950/15">
                <Icon size={17} />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-black text-slate-950">{activity.title}</p>
                  <span className="text-xs font-bold text-slate-400">{activity.time}</span>
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-500">{activity.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
