import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import UserRoleBadge from './UserRoleBadge';
import UserStatusBadge from './UserStatusBadge';

function formatDateTime(value) {
  if (!value) {
    return 'Not set';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleString();
}

export default function UserProfileDrawer({ user, isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && user ? (
        <>
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            animate={{ x: 0 }}
            className="fixed bottom-0 right-0 top-0 z-50 w-[min(28rem,100vw)] overflow-y-auto border-l border-white/70 bg-white/95 p-6 text-slate-950 shadow-[0_30px_100px_rgba(15,23,42,0.28)] backdrop-blur-2xl"
            exit={{ x: '100%' }}
            initial={{ x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">User profile</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight">{user.fullName}</h2>
              </div>
              <button
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-950"
                onClick={onClose}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {user.roles.map((role) => <UserRoleBadge key={role} role={role} />)}
              <UserStatusBadge status={user.verificationStatus} />
              <UserStatusBadge status={user.accountStatus} />
            </div>

            <div className="mt-6 space-y-4">
              {[
                ['Email', user.email],
                ['Matric number', user.matricNumber || 'Administrative account'],
                ['Department', user.department],
                ['Level', user.level ? `${user.level} Level` : user.adminTitle],
                ['Last active', formatDateTime(user.lastActive)],
                ['Created', formatDateTime(user.createdAt)],
              ].map(([label, value]) => (
                <div className="rounded-lg bg-slate-50 p-4" key={label}>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
                  <p className="mt-2 text-sm font-black text-slate-800">{value}</p>
                </div>
              ))}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
