import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { Mail, Megaphone, Search, ShieldCheck } from 'lucide-react';
import { CandidateAccessState } from '@/components/candidate/CandidateAccessState.jsx';
import { useCandidateMessages } from '@/hooks/queries/useCandidateMessages.js';

const categoryIcons = {
  'Election Notice': Megaphone,
  'Admin Communication': ShieldCheck,
  'Candidate Notification': Mail,
};

export function CandidateMessagesPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error, isError, isLoading } = useCandidateMessages();
  const messageThreads = data?.messages || [];
  const [activeThreadId, setActiveThreadId] = useState(null);
  const activeThread = useMemo(
    () => messageThreads.find((thread) => thread.id === activeThreadId) || messageThreads[0],
    [activeThreadId],
  );

  useEffect(() => {
    if (reduceMotion || !rootRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidate-reveal',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', stagger: 0.05 },
      );
    }, rootRef);

    return () => context.revert();
  }, [reduceMotion]);

  useEffect(() => {
    if (!activeThreadId && messageThreads[0]?.id) {
      setActiveThreadId(messageThreads[0].id);
    }
  }, [activeThreadId, messageThreads]);

  if (isLoading) {
    return <div className="candidate-reveal rounded-lg bg-white/88 p-6 text-sm font-black text-slate-500">Loading candidate messages...</div>;
  }

  if (isError) {
    return <CandidateAccessState title="Candidate messages unavailable" message={error?.message} />;
  }

  if (data?.access?.blocked) {
    return <CandidateAccessState title={data?.access?.title} message={data?.access?.message} />;
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-7xl space-y-6">
      <section className="candidate-reveal overflow-hidden rounded-lg border border-[#0b2d63]/12 bg-[#071832] p-6 text-white shadow-[0_30px_100px_rgba(8,29,63,0.24)] sm:p-8 lg:p-10">
        <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-blue-100">
          Candidate messages
        </span>
        <h1 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
          Election notices and admin communications.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/78 sm:text-base">
          Real derived notices for approvals, election status updates, result publication, and profile readiness.
        </p>
      </section>

      <section className="candidate-reveal grid overflow-hidden rounded-lg border border-white/80 bg-white/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
          <div className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-slate-500">
            <Search size={17} />
            <span className="text-sm font-medium">Search messages</span>
          </div>
          <div className="mt-4 space-y-2">
            {messageThreads.map((thread) => {
              const Icon = categoryIcons[thread.type] || Mail;
              const active = thread.id === activeThreadId;

              return (
                <button
                  className={`w-full rounded-lg border p-4 text-left transition ${
                    active ? 'border-[#0b2d63] bg-[#0b2d63]/6' : 'border-slate-200 bg-white hover:border-blue-200'
                  }`}
                  key={thread.id}
                  onClick={() => setActiveThreadId(thread.id)}
                  type="button"
                >
                  <div className="flex items-start gap-3">
                    <Icon className="mt-0.5 text-[#0b2d63]" size={18} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-black text-slate-950">{thread.title}</p>
                        {thread.unread ? <span className="h-2 w-2 rounded-full bg-[#0b2d63]" /> : null}
                      </div>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{thread.type}</p>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{thread.preview}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <article className="p-5 sm:p-6">
          {activeThread ? <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">{activeThread.type}</p> : null}
          <h2 className="mt-2 text-2xl font-black text-slate-950">{activeThread?.title || 'No messages yet'}</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {activeThread ? `${activeThread.sender} - ${new Date(activeThread.time).toLocaleString()}` : 'Candidate notices will appear here.'}
          </p>
          <div className="mt-6 rounded-lg bg-slate-50 p-5 text-sm leading-7 text-slate-600">
            <p>{activeThread?.preview || 'No derived candidate messages are currently available.'}</p>
          </div>
        </article>
      </section>
    </div>
  );
}
