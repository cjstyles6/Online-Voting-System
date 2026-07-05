import React from 'react';
import { Menu } from 'lucide-react';
import NotificationsMenu from './NotificationsMenu';
import UserProfileMenu from './UserProfileMenu';
import AdminBreadcrumbs from './AdminBreadcrumbs';
import QuickActionsMenu from './QuickActionsMenu';
import ThemeTogglePlaceholder from './ThemeTogglePlaceholder';

const AdminNavbar = ({ toggleMobileSidebar }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/78 px-4 py-3 shadow-sm shadow-slate-200/60 backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileSidebar}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/70 bg-white/80 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63] lg:hidden"
          aria-label="Open admin navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <AdminBreadcrumbs />

        <div className="hidden min-w-0 flex-1 md:block">
          <p className="truncate text-sm font-black text-slate-900">Admin Console</p>
          <p className="truncate text-xs font-semibold text-slate-500">Manage elections, users, candidates, and results</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <QuickActionsMenu />
          <ThemeTogglePlaceholder />
          <NotificationsMenu />
        </div>
        <div className="hidden h-8 w-px bg-slate-200/80 sm:block" />
        <UserProfileMenu />
      </div>
    </header>
  );
};

export default AdminNavbar;
