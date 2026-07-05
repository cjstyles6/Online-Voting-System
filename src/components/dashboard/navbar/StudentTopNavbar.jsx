import { useState } from 'react';
import { Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth.js';
import { NotificationPanel } from '@/components/dashboard/notifications/NotificationPanel.jsx';

export function StudentTopNavbar({ notifications = [], onMenuClick, profile }) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { signOut } = useAuth();
  const unreadCount = notifications.filter((item) => item.unread).length;
  const hasProfile = Boolean(profile);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/78 px-4 py-3 shadow-sm shadow-slate-200/60 backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63] lg:hidden"
          onClick={onMenuClick}
          type="button"
        >
          <Menu size={20} />
        </button>

        <div className="hidden min-w-0 flex-1 md:block">
          <p className="truncate text-sm font-black text-slate-900">Student Portal</p>
          <p className="truncate text-xs font-semibold text-slate-500">Elections, candidates, voting, and results</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <button
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
              onClick={() => setIsNotificationsOpen((value) => !value)}
              type="button"
            >
              <Bell size={19} />
              {unreadCount > 0 ? (
                <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b2d63] px-1 text-[10px] font-black text-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>
            {isNotificationsOpen ? <NotificationPanel notifications={notifications} /> : null}
          </div>

          <div className="hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:flex">
            {profile?.avatarUrl ? (
              <img
                alt=""
                className="h-9 w-9 rounded-xl object-cover"
                src={profile.avatarUrl}
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b2d63] text-xs font-black text-white">
                {profile?.avatarInitials || ''}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-sm font-black text-slate-900">
                {hasProfile ? profile.fullName : 'Loading profile'}
              </span>
              <span className="block truncate text-xs font-semibold text-slate-500">
                {hasProfile ? profile.department : 'Supabase account'}
              </span>
            </span>
          </div>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:text-red-600"
            onClick={signOut}
            type="button"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
