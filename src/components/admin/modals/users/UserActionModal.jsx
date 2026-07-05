import { AnimatePresence, motion } from 'framer-motion';

const actionCopy = {
  verify: ['Verify student', 'This user will be marked as verified and eligible for voting access.', 'Verify User'],
  suspend: ['Suspend account', 'This account will be restricted from active platform workflows.', 'Suspend Account'],
  reactivate: ['Reactivate account', 'This account will be restored to active status.', 'Reactivate Account'],
  'assign-role': ['Assign role', 'Placeholder action for future role assignment workflows.', 'Confirm Placeholder'],
  'remove-role': ['Remove role', 'Placeholder action for future role removal workflows.', 'Confirm Placeholder'],
  'reset-password': ['Reset password', 'Placeholder action for future secure password reset flows.', 'Confirm Placeholder'],
};

export default function UserActionModal({ action, isOpen, onClose, onConfirm, user }) {
  const [title, description, confirmLabel] = actionCopy[action] || actionCopy.verify;

  return (
    <AnimatePresence>
      {isOpen && user ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
        >
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-lg border border-white/70 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(15,23,42,0.28)]"
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">User action</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight">{title}</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-600">{description}</p>
            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-950">{user.fullName}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{user.email}</p>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50" onClick={onClose} type="button">
                Cancel
              </button>
              <button className="min-h-11 rounded-lg bg-[#0b2d63] px-4 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#08204b]" onClick={onConfirm} type="button">
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
