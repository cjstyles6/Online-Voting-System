import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Edit3, Eye, MoreVertical } from 'lucide-react';

export default function PositionActionMenu({ electionId, position }) {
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

  return (
    <div className="relative" ref={menuRef}>
      <button
        aria-label={`${position.title} actions`}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <MoreVertical size={17} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute right-0 z-30 mt-2 w-48 overflow-hidden rounded-2xl border border-white/70 bg-white/95 p-2 shadow-[0_18px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
          >
            <Link
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]"
              onClick={() => setIsOpen(false)}
              to={`/admin/elections/${electionId}/positions/${position.id}`}
            >
              <Eye size={16} />
              View details
            </Link>
            <Link
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-[#0b2d63]/6 hover:text-[#0b2d63]"
              onClick={() => setIsOpen(false)}
              to={`/admin/elections/${electionId}/positions/${position.id}/edit`}
            >
              <Edit3 size={16} />
              Edit position
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
