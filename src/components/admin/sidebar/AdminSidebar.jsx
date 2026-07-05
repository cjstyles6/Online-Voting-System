import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, GraduationCap, Shield, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { adminNavigationItems } from './adminNavigation';

const AdminSidebar = ({ isOpen, isMobileOpen, closeMobileSidebar, toggleSidebar }) => {
  const location = useLocation();

  const isCurrentRoute = (route) => {
    return route.match.some((path) => location.pathname === path || location.pathname.startsWith(`${path}/`));
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col border-r border-white/10 bg-[#06152d]/96 text-slate-300 shadow-[0_24px_80px_rgba(2,6,23,0.32)] backdrop-blur-2xl">
      <div className="z-10 flex min-h-20 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.03] px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#08204b] shadow-lg shadow-blue-950/25">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span
            className={cn(
              'whitespace-nowrap transition-all duration-300',
              !isOpen && "lg:opacity-0 lg:-translate-x-4"
            )}
          >
            <span className="block text-sm font-black leading-tight text-white">Admin Portal</span>
            <span className="block text-xs font-semibold text-blue-100/68">Election command center</span>
          </span>
        </div>

        <button
          onClick={closeMobileSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15 lg:hidden"
          aria-label="Close admin navigation"
        >
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <nav className="hide-scrollbar flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {adminNavigationItems.map((route) => {
          const active = isCurrentRoute(route);
          const Icon = route.icon;

          return (
            <NavLink
              key={route.path}
              to={route.path}
              onClick={closeMobileSidebar}
              className={() => cn(
                'group relative flex min-h-12 items-center rounded-2xl px-3 text-sm font-bold transition-all duration-200',
                active
                  ? 'bg-white text-[#08204b] shadow-lg shadow-blue-950/20'
                  : 'text-blue-50/76 hover:bg-white/10 hover:text-white'
              )}
              title={!isOpen ? route.label : undefined}
            >
              {active && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute -left-1 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-cyan-300"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}

              <Icon className={cn(
                'h-5 w-5 shrink-0 transition',
                active ? 'text-[#0b2d63]' : 'text-blue-200/80 group-hover:scale-105 group-hover:text-white'
              )} />

              <span className={cn(
                'ml-3 origin-left whitespace-nowrap transition-all duration-300',
                !isOpen && "lg:opacity-0 lg:scale-0 lg:w-0 lg:ml-0"
              )}>
                {route.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className={cn('mx-4 mb-4 rounded-2xl border border-white/10 bg-white/10 p-4 transition-all duration-300', !isOpen && 'lg:hidden')}>
        <div className="flex items-center gap-2 text-blue-50">
          <Shield size={16} />
          <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100/70">Secure Admin</p>
        </div>
        <p className="mt-2 text-sm font-bold text-white">Protected workspace</p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-cyan-300 to-white" />
        </div>
      </div>

      <div className="hidden shrink-0 border-t border-white/10 p-4 lg:flex">
        <button
          onClick={toggleSidebar}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 text-sm font-bold text-blue-50/76 transition hover:bg-white/10 hover:text-white"
          aria-label={isOpen ? 'Collapse admin sidebar' : 'Expand admin sidebar'}
        >
          <ChevronLeft className={cn(
            "w-5 h-5 transition-transform duration-300",
            !isOpen && "rotate-180"
          )} />
          <span className={cn(
            "text-sm font-medium transition-all duration-300",
            !isOpen && "opacity-0 w-0 hidden"
          )}>
            Collapse
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMobileSidebar}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed bottom-0 left-0 top-0 z-50 w-[min(19rem,calc(100vw-2rem))] lg:hidden"
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ width: 280 }}
        animate={{ width: isOpen ? 280 : 80 }}
        transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
        className="fixed inset-y-0 left-0 z-40 hidden h-screen overflow-hidden bg-[#06152d] lg:block"
      >
        <SidebarContent />
      </motion.aside>
    </>
  );
};

export default AdminSidebar;
