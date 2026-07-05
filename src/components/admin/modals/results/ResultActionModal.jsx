import { AnimatePresence, motion } from 'framer-motion';

const copy = {
  snapshot: ['Generate result snapshot', 'Create a frozen summary through the result aggregation workflow.', 'Generate Snapshot'],
  publish: ['Publish result', 'This result will be marked as visible to stakeholders.', 'Publish Result'],
  unpublish: ['Unpublish result', 'This result will be hidden from stakeholders while retaining the count.', 'Unpublish Result'],
  archive: ['Archive result', 'Move this result into the archived result state.', 'Archive Result'],
  'download-pdf': ['Download PDF', 'Prepare an official PDF result report when exports are enabled.', 'Download PDF'],
  'download-csv': ['Download CSV', 'Prepare tabular result data when exports are enabled.', 'Download CSV'],
  print: ['Print result', 'Prepare this result report for printing when exports are enabled.', 'Print Result'],
};

export default function ResultActionModal({ action, isOpen, onClose, onConfirm, result }) {
  const [title, description, confirmLabel] = copy[action] || copy.snapshot;

  return (
    <AnimatePresence>
      {isOpen && result ? (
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
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/70">Result action</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight">{title}</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-600">{description}</p>
            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-950">{result.title}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{result.totalVotes.toLocaleString()} counted votes</p>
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
