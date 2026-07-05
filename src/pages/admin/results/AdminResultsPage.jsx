import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Download, FileText, Loader2, Printer, Search } from 'lucide-react';
import ResultActionModal from '@/components/admin/modals/results/ResultActionModal';
import ResultStatsCards from '@/components/admin/results/ResultStatsCards';
import ResultStatusBadge from '@/components/admin/results/ResultStatusBadge';
import ResultsTable from '@/components/admin/tables/results/ResultsTable';
import { EmptyState, PageHeader, SectionCard, StatusBadge } from '@/components/admin/ui';
import { usePublishResults } from '@/hooks/mutations/usePublishResults.js';
import { useAdminResults } from '@/hooks/queries/useAdminResults.js';

const allFilter = 'All';

export function AdminResultsPage() {
  const rootRef = useRef(null);
  const [query, setQuery] = useState('');
  const [sessionFilter, setSessionFilter] = useState(allFilter);
  const [statusFilter, setStatusFilter] = useState(allFilter);
  const [publicationFilter, setPublicationFilter] = useState(allFilter);
  const [actionState, setActionState] = useState({ action: null, result: null });
  const [feedback, setFeedback] = useState(null);
  const filters = {
    publication: publicationFilter,
    search: query,
    session: sessionFilter,
    status: statusFilter,
  };
  const { data, error, isError, isLoading, refetch } = useAdminResults(filters);
  const publishResults = usePublishResults();
  const results = data?.results || [];
  const sessions = data?.filters?.sessions || [];
  const electionStatuses = data?.filters?.statuses || [];
  const publicationStatuses = data?.filters?.publicationStatuses || [];

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.results-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  const filteredResults = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return results.filter((result) => {
      const matchesQuery =
        !normalizedQuery ||
        result.title.toLowerCase().includes(normalizedQuery) ||
        result.session.toLowerCase().includes(normalizedQuery);
      const matchesSession = sessionFilter === allFilter || result.session === sessionFilter;
      const matchesStatus = statusFilter === allFilter || result.electionStatus === statusFilter;
      const matchesPublication = publicationFilter === allFilter || result.resultStatus === publicationFilter;

      return matchesQuery && matchesSession && matchesStatus && matchesPublication;
    });
  }, [publicationFilter, query, results, sessionFilter, statusFilter]);

  function openAction(action, result) {
    setActionState({ action, result });
  }

  async function confirmAction() {
    const { action, result } = actionState;

    if (!result) {
      setActionState({ action: null, result: null });
      return;
    }

    try {
      if (['publish', 'unpublish'].includes(action)) {
        await publishResults.mutateAsync({ electionId: result.id, publish: action === 'publish' });
        setFeedback(`${result.title} is now ${action === 'publish' ? 'published' : 'unpublished'}.`);
      } else if (action === 'archive') {
        setFeedback(`${result.title}: archive workflow is reserved until result archival is enabled.`);
      } else if (action === 'snapshot') {
        setFeedback(`${result.title}: snapshot generation is reserved for the aggregation workflow.`);
      } else {
        setFeedback(`${result.title}: ${action.replace('-', ' ')} export is not connected yet.`);
      }
    } catch (requestError) {
      setFeedback(requestError.message || 'Result action failed.');
    }

    setActionState({ action: null, result: null });
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="results-reveal">
        <PageHeader
          eyebrow="Result Administration"
          title="Results Management"
          description="Review completed elections, publish official outcomes, and prepare export-ready result artifacts."
          meta={<div className="mt-4"><StatusBadge status={`${filteredResults.length} visible`} showDot={false} /></div>}
        />
      </div>

      <div className="results-reveal">
        <ResultStatsCards results={results} />
      </div>

      <section className="results-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Certification workspace</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Control publication, exports, and audit-ready snapshots for every completed election.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              Results are loaded from Supabase snapshots, with live vote totals shown when an official snapshot has not been generated yet.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ['download-pdf', 'Download PDF', FileText],
              ['download-csv', 'Download CSV', Download],
              ['print', 'Print result', Printer],
            ].map(([action, label, Icon]) => (
              <button
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/10 px-4 text-sm font-black text-white transition hover:bg-white/15"
                disabled={!results.length}
                key={action}
                onClick={() => openAction(action, filteredResults[0] || results[0])}
                type="button"
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {feedback ? (
          <motion.div animate={{ opacity: 1, y: 0 }} className="results-reveal rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800" exit={{ opacity: 0, y: -8 }} initial={{ opacity: 0, y: -8 }}>
            <div className="flex items-center justify-between gap-4">
              <span>{feedback}</span>
              <button className="text-emerald-900/70 hover:text-emerald-950" onClick={() => setFeedback(null)} type="button">Dismiss</button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SectionCard className="results-reveal rounded-lg" contentClassName="p-0" title="Completed Elections" description="Search, filter, publish, unpublish, archive, and export result records.">
        <div className="border-b border-slate-100/80 p-4 sm:p-5">
          <div className="grid gap-3 xl:grid-cols-[1fr_auto_auto_auto] xl:items-center">
            <label className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
              <Search className="h-5 w-5 text-slate-400" />
              <input className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400" onChange={(event) => setQuery(event.target.value)} placeholder="Search results by election or session" type="search" value={query} />
            </label>
            <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setSessionFilter(event.target.value)} value={sessionFilter}>
              {[allFilter, ...sessions].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              {[allFilter, ...electionStatuses].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setPublicationFilter(event.target.value)} value={publicationFilter}>
              {[allFilter, ...publicationStatuses].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid min-h-56 place-items-center p-6">
            <div className="flex items-center gap-3 text-sm font-black text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading Supabase results...
            </div>
          </div>
        ) : isError ? (
          <div className="p-6">
            <EmptyState
              icon={FileText}
              title="Could not load result records"
              description={error?.message || 'Supabase returned an error while loading admin results.'}
              action={<button className="rounded-lg bg-[#0b2d63] px-4 py-2 text-sm font-black text-white" onClick={() => refetch()} type="button">Retry</button>}
            />
          </div>
        ) : (
          <ResultsTable onAction={openAction} results={filteredResults} />
        )}
      </SectionCard>

      {!isLoading && !isError ? <div className="results-reveal grid gap-4 md:grid-cols-3">
        {results.map((result) => (
          <div className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl" key={result.id}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-black text-slate-950">{result.title}</h3>
              <ResultStatusBadge status={result.resultStatus} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-500">{result.session} / {result.turnout}% turnout</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button className="min-h-10 rounded-lg bg-[#0b2d63] px-3 text-sm font-black text-white" onClick={() => openAction(result.resultStatus === 'Published' ? 'unpublish' : 'publish', result)} type="button">
                {result.resultStatus === 'Published' ? 'Unpublish' : 'Publish'}
              </button>
              <button className="min-h-10 rounded-lg bg-slate-100 px-3 text-sm font-black text-slate-700" onClick={() => openAction('snapshot', result)} type="button">
                Snapshot
              </button>
            </div>
          </div>
        ))}
      </div> : null}

      <ResultActionModal
        action={actionState.action}
        isOpen={Boolean(actionState.result)}
        onClose={() => setActionState({ action: null, result: null })}
        onConfirm={confirmAction}
        result={actionState.result}
      />
    </div>
  );
}
