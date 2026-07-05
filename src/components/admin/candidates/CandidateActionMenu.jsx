import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, FileSearch, MoreVertical, UserMinus, X } from 'lucide-react';

export default function CandidateActionMenu({ candidate, onAction }) {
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
    onAction?.(action, candidate);
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        aria-label={`${candidate.fullName} actions`}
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
            className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-lg border border-white/70 bg-white/95 p-2 shadow-[0_18px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
          >
            <Link
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]"
              onClick={() => setIsOpen(false)}
              to={`/admin/candidates/${candidate.id}`}
            >
              <Eye size={16} />
              View details
            </Link>
            <button
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              onClick={() => handleAction('approve')}
              type="button"
            >
              <Check size={16} />
              Approve
            </button>
            <button
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-amber-50 hover:text-amber-700"
              onClick={() => handleAction('review')}
              type="button"
            >
              <FileSearch size={16} />
              Under review
            </button>
            <button
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-zinc-50 hover:text-zinc-700"
              onClick={() => handleAction('withdraw')}
              type="button"
            >
              <UserMinus size={16} />
              Withdraw
            </button>
            <button
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
              onClick={() => handleAction('reject')}
              type="button"
            >
              <X size={16} />
              Reject
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
