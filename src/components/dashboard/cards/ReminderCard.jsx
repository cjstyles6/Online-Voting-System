export function ReminderCard({ reminders = [] }) {
  return (
    <article className="dashboard-reveal rounded-2xl border border-white/80 bg-white/86 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/60">Voting reminders</p>
      <h3 className="mt-2 text-lg font-black text-slate-950">Important next steps</h3>

      <div className="mt-5 space-y-3">
        {reminders.map((item) => {
          const Icon = item.icon;

          return (
            <div className="rounded-2xl bg-slate-50 p-4" key={item.id}>
              <div className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b2d63] shadow-sm">
                  <Icon size={18} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-black text-slate-900">{item.title}</p>
                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#0b2d63]">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
