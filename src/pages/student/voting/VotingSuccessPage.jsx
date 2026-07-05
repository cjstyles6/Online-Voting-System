import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Alert } from '@/components/ui/Alert.jsx';
import { ROUTES } from '@/constants/routes';

function formatTimestamp(value) {
  if (!value) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function VotingSuccessPage() {
  const location = useLocation();
  const receiptHash = location.state?.receiptHash;
  const receipts = location.state?.receipts || [];
  const latestReceipt = useMemo(() => receipts.at(-1) || null, [receipts]);
  const receiptId = receiptHash || latestReceipt?.receipt_hash || null;
  const timestamp = useMemo(() => formatTimestamp(latestReceipt?.cast_at), [latestReceipt?.cast_at]);
  const hasReceipt = Boolean(receiptId);
  const pageMessage = location.state?.message;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-5xl flex-col justify-center space-y-6">
      <section className="overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)]">
        <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(56,189,248,0.22),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.11),transparent_38%)]" />
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="relative"
              initial={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-100">
                Vote recorded
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-normal sm:text-5xl">
                {hasReceipt ? 'Your vote has been successfully submitted.' : 'Ballot status confirmed.'}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
                {hasReceipt
                  ? 'The ballot receipt below comes from the saved vote record. Your selections remain private while the receipt can verify inclusion later.'
                  : pageMessage || 'No new vote was submitted in this session.'}
              </p>
              {location.state?.electionTitle ? (
                <p className="mt-3 text-sm font-bold text-cyan-100/80">{location.state.electionTitle}</p>
              ) : null}
            </motion.div>
          </div>

          <motion.div
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            className="border-t border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl sm:p-8 lg:border-l lg:border-t-0"
            transition={{ duration: 11, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04), rgba(14,165,233,0.12))',
              backgroundSize: '180% 180%',
            }}
          >
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100/72">
              Voting receipt
            </p>
            <div className="mt-6 space-y-4">
              <div className="border-t border-white/14 pt-4">
                <p className="text-sm text-blue-50/58">Status</p>
                <p className="mt-1 text-2xl font-black">{hasReceipt ? 'Recorded' : 'No new receipt'}</p>
              </div>
              {receipts.length > 1 ? (
                <div className="border-t border-white/14 pt-4">
                  <p className="text-sm text-blue-50/58">Votes recorded</p>
                  <p className="mt-1 text-2xl font-black">{receipts.length}</p>
                </div>
              ) : null}
              <div className="border-t border-white/14 pt-4">
                <p className="text-sm text-blue-50/58">Receipt ID</p>
                <p className="mt-2 select-all rounded-lg bg-white/10 px-3 py-2 font-mono text-sm font-black">
                  {receiptId || 'No receipt generated'}
                </p>
              </div>
              <div className="border-t border-white/14 pt-4">
                <p className="text-sm text-blue-50/58">Timestamp</p>
                <p className="mt-1 font-black">{timestamp}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {!hasReceipt ? (
        <Alert
          message="Open an active ballot from the voting center to submit a new vote and receive a Supabase receipt hash."
          title="No receipt available"
          type="info"
        />
      ) : null}

      <section className="rounded-lg border border-white/70 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">
          What happens next
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            {
              title: 'Receipt stored',
              description: 'The receipt hash is saved on your vote row and can be used for later verification.',
            },
            {
              title: 'Progress updated',
              description: 'Your voting progress refreshes from the votes table for this election.',
            },
            {
              title: 'Results stay private',
              description: 'Results remain unavailable until the election results flow publishes them.',
            },
          ].map((item) => (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4" key={item.title}>
              <p className="text-sm font-black text-slate-900">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#071832] px-5 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0b2d63]"
          to={ROUTES.student.dashboard}
        >
          Return to Dashboard
        </Link>
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63]"
          to={ROUTES.student.results}
        >
          View Election Results
          <ArrowRight size={16} strokeWidth={2.4} />
        </Link>
      </div>
    </div>
  );
}
