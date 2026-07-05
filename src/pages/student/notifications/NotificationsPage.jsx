import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { Alert } from '@/components/ui/Alert.jsx';
import { useStudentNotifications } from '@/hooks/queries/useStudentNotifications.js';
import { useStudentRealtimeNotifications } from '@/hooks/realtime/useStudentRealtimeNotifications.js';

const defaultFilters = ['all', 'unread'];

function Panel({ children, className = '' }) {
  return (
    <article
      className={`notifications-reveal rounded-lg border border-white/70 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </article>
  );
}

export function NotificationsPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState('all');
  const { data, error, isError, isLoading, refetch } = useStudentNotifications();
  useStudentRealtimeNotifications();
  const notifications = data?.notifications || [];
  const unreadCount = notifications.filter((item) => item.unread).length;
  const filters = useMemo(
    () => [...defaultFilters, ...new Set(notifications.map((item) => item.category).filter(Boolean))],
    [notifications],
  );

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'all') {
      return notifications;
    }

    if (activeFilter === 'unread') {
      return notifications.filter((item) => item.unread);
    }

    return notifications.filter((item) => item.category === activeFilter);
  }, [activeFilter, notifications]);

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.notifications-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out', stagger: 0.045 },
      );
    }, rootRef);

    return () => context.revert();
  }, [filteredNotifications.length, reduceMotion]);

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="notifications-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.35fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
                Notification center
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                Stay current on voting deadlines, results, and account updates.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                Review priority notices from the student voting portal in a focused inbox.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{notifications.length}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Total
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">{unreadCount}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Unread
                  </p>
                </div>
                <div className="border-t border-white/14 pt-4">
                  <p className="text-2xl font-black">
                    {new Set(notifications.map((item) => item.category)).size}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-blue-100/65">
                    Categories
                  </p>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            animate={reduceMotion ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Priority notice
            </p>
            <h2 className="mt-3 text-2xl font-black leading-tight">
              {notifications.find((item) => item.unread)?.title ?? 'All caught up'}
            </h2>
            <p className="mt-4 text-sm leading-6 text-blue-50/72">
              {notifications.find((item) => item.unread)?.message ??
                'No unread student voting notifications right now.'}
            </p>
          </motion.div>
        </div>
      </section>

      {isError ? (
        <Alert
          message={error?.message || 'Unable to load notifications from Supabase.'}
          title="Notifications unavailable"
          type="error"
        />
      ) : null}

      <Panel className="p-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              className={`min-h-10 rounded-lg px-4 text-xs font-black uppercase tracking-[0.12em] transition ${
                activeFilter === filter
                  ? 'bg-[#071832] text-white'
                  : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
              key={filter}
              onClick={() => setActiveFilter(filter)}
              type="button"
            >
              {filter === 'all' ? 'All' : filter}
            </button>
          ))}
        </div>
      </Panel>

      <section className="grid gap-4">
        {isLoading ? (
          [0, 1, 2].map((item) => (
            <div
              className="h-36 animate-pulse rounded-lg border border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.06)]"
              key={item}
            />
          ))
        ) : filteredNotifications.length ? (
          filteredNotifications.map((item) => (
            <Panel className="p-5 sm:p-6" key={item.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-500">
                    {item.category}
                  </span>
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-blue-700">
                      {item.priority}
                    </span>
                    {item.unread ? (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-emerald-700">
                        Unread
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-4 text-xl font-black text-slate-950">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{item.message}</p>
                </div>
                {item.actionRoute ? (
                  <Link
                    className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 transition hover:border-blue-200 hover:text-[#0b2d63]"
                    to={item.actionRoute}
                  >
                    {item.actionLabel || 'Open'}
                  </Link>
                ) : (
                  <span className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-black text-slate-500">
                    Derived notice
                  </span>
                )}
              </div>
            </Panel>
          ))
        ) : (
          <section className="rounded-lg border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-950">No notifications found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Change the filter to see more student portal notices.
            </p>
            {isError ? (
              <button
                className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#071832] px-4 text-sm font-black text-white transition hover:bg-[#0b2d63]"
                onClick={() => refetch()}
                type="button"
              >
                Retry
              </button>
            ) : null}
          </section>
        )}
      </section>
    </div>
  );
}
