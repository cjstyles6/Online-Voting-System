import React, { useState, useRef, useEffect } from 'react';
import { User, Settings, LogOut, ChevronDown, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const UserProfileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { profile, signOut, user } = useAuth();

  const email = user?.email || user?.user_metadata?.email || 'admin@university.edu';
  const name = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.fullName || 'Admin User';
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
        className="flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/70 p-1.5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white"
        aria-label="Open admin profile menu"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0b2d63] text-white shadow-md shadow-blue-950/20">
          <span className="text-xs font-black">{initials || 'A'}</span>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-500 hidden sm:block" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-white/70 bg-white/92 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
          >
            <div className="border-b border-slate-100/80 bg-slate-50/80 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b2d63] text-xs font-black text-white">
                  {initials || 'A'}
                </span>
                <span className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-900">{name}</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-500">{email}</p>
                </span>
              </div>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                <ShieldCheck size={13} />
                Admin verified
              </div>
            </div>

            <div className="space-y-1 p-2">
              <Link
                to="/admin/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-slate-700 transition-all hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]"
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </Link>

              <Link
                to="/admin/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-slate-700 transition-all hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]"
              >
                <Settings className="w-4 h-4" />
                <span>Account Settings</span>
              </Link>
            </div>

            <div className="border-t border-slate-100/80 p-2">
              <button
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-red-600 transition-all hover:bg-red-50"
                onClick={async () => {
                  setIsOpen(false);
                  await signOut?.();
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfileMenu;
