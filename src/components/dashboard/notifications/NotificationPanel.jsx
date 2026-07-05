import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

export function NotificationPanel({ notifications = [] }) {
  return (
    <section
      className="absolute right-0 top-14 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]"
      id="notifications"
    >
      <div className="border-b border-slate-100 px-5 py-4">
        <p className="text-sm font-black text-slate-950">Notifications</p>
        <p className="mt-1 text-xs font-semibold text-slate-500">Election reminders and updates</p>
      </div>

      <div className="max-h-96 overflow-y-auto p-2">
        {notifications.length ? (
          notifications.map((item) => {
            const Icon = item.icon || Bell;

            return (
              <article
                className="group rounded-2xl p-3 transition hover:bg-slate-50"
                key={item.id}
              >
                <div className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b2d63]/8 text-[#0b2d63]">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-black text-slate-950">{item.title}</p>
                      {item.unread ? <span className="mt-1 h-2 w-2 rounded-full bg-blue-600" /> : null}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{item.message}</p>
                    <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                      {item.category}
                    </span>
                    {item.actionRoute ? (
                      <Link
                        className="mt-2 inline-flex text-xs font-black text-[#0b2d63] transition hover:text-blue-700"
                        to={item.actionRoute}
                      >
                        {item.actionLabel || 'Open'}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="p-6 text-center">
            <p className="text-sm font-bold text-slate-700">No notifications yet</p>
            <p className="mt-1 text-xs text-slate-500">Election updates will appear here.</p>
          </div>
        )}
      </div>
    </section>
  );
}
