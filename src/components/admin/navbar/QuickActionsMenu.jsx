import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Plus, UserPlus, Vote } from 'lucide-react';

const actions = [
  {
    label: 'Create election',
    description: 'Start a new voting cycle',
    href: '/admin/elections/create',
    icon: Plus,
  },
  {
    label: 'Review candidates',
    description: 'Check pending applications',
    href: '/admin/candidates',
    icon: UserPlus,
  },
  {
    label: 'Publish results',
    description: 'Open result controls',
    href: '/admin/results',
    icon: Vote,
  },
  {
    label: 'Audit activity',
    description: 'Inspect system events',
    href: '/admin/audit-logs',
    icon: FileText,
  },
];

export default function QuickActionsMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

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
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex h-11 items-center justify-center rounded-2xl bg-[#0b2d63] px-3 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-[#08204b] sm:px-4"
      >
        <span className="sm:hidden">Actions</span>
        <span className="hidden sm:inline">Quick Actions</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 z-50 mt-3 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/70 bg-white/92 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur-2xl"
          >
            <div className="border-b border-slate-100/80 bg-slate-50/80 px-4 py-3">
              <p className="text-sm font-black text-slate-950">Admin shortcuts</p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">Common election operations</p>
            </div>

            <div className="p-2">
              {actions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-[#0b2d63]/6"
                    key={action.href}
                    onClick={() => setIsOpen(false)}
                    to={action.href}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0b2d63]">
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-black text-slate-900">{action.label}</span>
                      <span className="block truncate text-xs font-semibold text-slate-500">{action.description}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
