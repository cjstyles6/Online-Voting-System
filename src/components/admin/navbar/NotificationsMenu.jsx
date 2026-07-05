import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2, Info, ShieldAlert, UserCheck, Vote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';

const notifications = [
  {
    id: 1,
    title: 'Candidate approval pending',
    text: '3 candidate profiles are waiting for administrative review.',
    time: '5m ago',
    read: false,
    icon: UserCheck,
    tone: 'blue',
  },
  {
    id: 2,
    title: 'Election window opened',
    text: 'Student Union Government Election is now active.',
    time: '1h ago',
    read: false,
    icon: Vote,
    tone: 'emerald',
  },
  {
    id: 3,
    title: 'Security review logged',
    text: 'A privileged settings access event was recorded.',
    time: '4h ago',
    read: false,
    icon: ShieldAlert,
    tone: 'amber',
  },
  {
    id: 4,
    title: 'System check complete',
    text: 'Ballot integrity checks completed successfully.',
    time: '1d ago',
    read: true,
    icon: CheckCircle2,
    tone: 'slate',
  },
];

const toneClasses = {
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-[#0b2d63]',
  emerald: 'bg-emerald-50 text-emerald-700',
  slate: 'bg-slate-100 text-slate-500',
};

const NotificationsMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/70 bg-white/70 text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
        aria-label={`${unreadCount} unread admin notifications`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 z-50 mt-3 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/70 bg-white/92 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100/80 bg-slate-50/80 p-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">Notifications</h3>
                <p className="mt-0.5 text-xs font-semibold text-slate-500">Recent administrative activity</p>
              </div>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#0b2d63]/10 px-2.5 py-1 text-xs font-black text-[#0b2d63]">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="hide-scrollbar max-h-80 overflow-y-auto p-2">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'mb-1 flex cursor-pointer items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-50',
                    !notification.read ? 'bg-blue-50/50' : ''
                  )}
                >
                  {(() => {
                    const Icon = notification.icon || Info;

                    return (
                      <div className={cn('mt-0.5 rounded-full p-2', toneClasses[notification.tone] || toneClasses.slate)}>
                        <Icon className="h-4 w-4" />
                      </div>
                    );
                  })()}
                  <div className={cn(
                    'min-w-0 flex-1 space-y-1',
                  )}>
                    <p className="text-sm font-black text-slate-900">{notification.title}</p>
                    <p className={cn(
                      'text-sm leading-5 transition-colors',
                      !notification.read ? 'font-semibold text-slate-700' : 'text-slate-600'
                    )}>
                      {notification.text}
                    </p>
                    <p className="text-xs text-slate-400">{notification.time}</p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-[#0A2540] mt-2"></div>
                  )}
                </div>
              ))}
            </div>

            <button className="w-full border-t border-slate-100/80 p-3 text-center text-xs font-black text-[#0b2d63] transition hover:bg-slate-50">
              View all notifications
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationsMenu;
