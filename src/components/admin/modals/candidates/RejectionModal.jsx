import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const rejectionSchema = z.object({
  reason: z.string().trim().min(10, 'Enter a clear rejection reason.'),
});

export default function RejectionModal({ candidate, isOpen, onClose, onReject }) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: { reason: '' },
    resolver: zodResolver(rejectionSchema),
  });

  useEffect(() => {
    if (!isOpen) {
      reset({ reason: '' });
    }
  }, [isOpen, reset]);

  return (
    <AnimatePresence>
      {isOpen && candidate ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
        >
          <motion.form
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-lg rounded-lg border border-white/70 bg-white p-6 text-slate-950 shadow-[0_30px_100px_rgba(15,23,42,0.28)]"
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            onSubmit={handleSubmit((values) => onReject?.(values.reason))}
            transition={{ duration: 0.18 }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-red-600/80">Reject candidate</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight">{candidate.fullName}</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
              Add a clear reason. This reason is stored on the candidate record for administrative review.
            </p>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-black text-slate-800">Rejection reason</span>
              <textarea
                className="min-h-32 w-full resize-none rounded-lg border border-slate-200/80 bg-white px-4 py-3 text-sm font-semibold leading-6 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-red-300 focus:ring-4 focus:ring-red-500/10"
                placeholder="Explain why this candidate cannot be approved yet."
                {...register('reason')}
              />
              {errors.reason ? <p className="mt-2 text-xs font-bold text-red-600">{errors.reason.message}</p> : null}
            </label>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className="min-h-11 rounded-lg bg-red-600 px-4 text-sm font-black text-white shadow-lg shadow-red-950/15 transition hover:bg-red-700"
                type="submit"
              >
                Reject Candidate
              </button>
            </div>
          </motion.form>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
