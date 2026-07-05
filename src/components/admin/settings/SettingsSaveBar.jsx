import { AnimatePresence, motion } from 'framer-motion';

export default function SettingsSaveBar({ hasChanges, isSubmitting, onReset }) {
  return (
    <AnimatePresence>
      {hasChanges ? (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="sticky bottom-4 z-20 rounded-lg border border-white/70 bg-[#06152d] p-4 text-white shadow-[0_24px_80px_rgba(15,23,42,0.24)] backdrop-blur-2xl"
          exit={{ opacity: 0, y: 16 }}
          initial={{ opacity: 0, y: 16 }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-black">Unsaved settings changes</p>
              <p className="mt-1 text-xs font-semibold text-blue-50/70">Review and save when your admin configuration is ready.</p>
            </div>
            <div className="flex gap-2">
              <button className="min-h-11 rounded-lg border border-white/15 bg-white/10 px-4 text-sm font-black text-white transition hover:bg-white/15" onClick={onReset} type="button">
                Reset
              </button>
              <button className="min-h-11 rounded-lg bg-white px-4 text-sm font-black text-[#0b2d63] shadow-lg shadow-blue-950/20 transition hover:bg-blue-50" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Saving...' : 'Save settings'}
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
