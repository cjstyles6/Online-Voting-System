import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, KeyRound, MoreVertical, ShieldMinus, ShieldPlus, UserCheck, UserMinus, X } from 'lucide-react';

export default function UserActionMenu({ user, onAction, onPreview }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleAction(action) {
    onAction?.(action, user);
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        aria-label={`${user.fullName} actions`}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <MoreVertical size={17} />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-lg border border-white/70 bg-white/95 p-2 shadow-[0_18px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
          >
            <Link className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]" to={`/admin/users/${user.id}`}>
              <Eye size={16} />
              View details
            </Link>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]" onClick={() => { onPreview?.(user); setIsOpen(false); }} type="button">
              <UserCheck size={16} />
              Quick profile
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700" onClick={() => handleAction('verify')} type="button">
              <Check size={16} />
              Verify student
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-red-600 transition hover:bg-red-50" onClick={() => handleAction('reject')} type="button">
              <X size={16} />
              Reject verification
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-amber-50 hover:text-amber-700" onClick={() => handleAction(user.accountStatus === 'Suspended' ? 'reactivate' : 'suspend')} type="button">
              {user.accountStatus === 'Suspended' ? <ShieldPlus size={16} /> : <ShieldMinus size={16} />}
              {user.accountStatus === 'Suspended' ? 'Reactivate account' : 'Suspend account'}
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-slate-50" onClick={() => handleAction('assign-role')} type="button">
              <UserCheck size={16} />
              Assign role
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-slate-50" onClick={() => handleAction('remove-role')} type="button">
              <UserMinus size={16} />
              Remove role
            </button>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-slate-50" onClick={() => handleAction('reset-password')} type="button">
              <KeyRound size={16} />
              Reset password
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
