import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, Archive, Download, FileText, Loader2, Printer } from 'lucide-react';
import {
  DepartmentParticipationChart,
  PositionComparisonChart,
  TurnoutPieChart,
  VoteDistributionChart,
} from '@/components/admin/charts/results/ResultsChartPanel';
import ResultActionModal from '@/components/admin/modals/results/ResultActionModal';
import PositionResultCard from '@/components/admin/results/PositionResultCard';
import ResultStatusBadge from '@/components/admin/results/ResultStatusBadge';
import WinnerCard from '@/components/admin/results/WinnerCard';
import { EmptyState, SectionCard, StatusBadge } from '@/components/admin/ui';
import { usePublishResults } from '@/hooks/mutations/usePublishResults.js';
import { useAdminResultDetails } from '@/hooks/queries/useAdminResultDetails.js';

function MetricBlock({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}

export default function AdminResultDetailsPage() {
  const { electionId } = useParams();
  const rootRef = useRef(null);
  const [action, setAction] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const { data: result, error, isError, isLoading, refetch } = useAdminResultDetails(electionId);
  const publishResults = usePublishResults();

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.result-detail-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Link className="inline-flex items-center gap-2 text-sm font-black text-slate-500" to="/admin/results">
          <ArrowLeft className="h-4 w-4" />
          Back to Results
        </Link>
        <SectionCard className="rounded-lg">
          <div className="grid min-h-56 place-items-center">
            <div className="flex items-center gap-3 text-sm font-black text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading result details from Supabase...
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (isError || !result) {
    return (
      <div className="space-y-6">
        <Link className="inline-flex items-center gap-2 text-sm font-black text-slate-500" to="/admin/results">
          <ArrowLeft className="h-4 w-4" />
          Back to Results
        </Link>
        <SectionCard className="rounded-lg">
          <EmptyState
            icon={FileText}
            title={isError ? 'Could not load result details' : 'Result not found'}
            description={isError ? error?.message : 'No Supabase election result exists for this election id.'}
            action={<button className="rounded-lg bg-[#0b2d63] px-4 py-2 text-sm font-black text-white" onClick={() => refetch()} type="button">Retry</button>}
          />
        </SectionCard>
      </div>
    );
  }

  async function confirmAction() {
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

    setAction(null);
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <Link className="result-detail-reveal inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]" to="/admin/results">
        <ArrowLeft className="h-4 w-4" />
        Back to Results
      </Link>

      <section className="result-detail-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <ResultStatusBadge status={result.resultStatus} />
            <div className="mt-3">
              <StatusBadge status={result.sourceLabel} showDot={false} />
            </div>
            <h1 className="mt-5 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">{result.title}</h1>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              {result.session} / Last updated {new Date(result.lastUpdated).toLocaleString()}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Total votes</p>
              <p className="mt-3 text-3xl font-black">{result.totalVotes.toLocaleString()}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Turnout</p>
              <p className="mt-3 text-3xl font-black">{result.turnout}%</p>
            </div>
          </div>
        </div>
      </section>

      <div className="result-detail-reveal grid gap-4 md:grid-cols-4">
        <MetricBlock label="Verified voters" value={result.verifiedVoters.toLocaleString()} />
        <MetricBlock label="Eligible voters" value={result.totalVoters.toLocaleString()} />
        <MetricBlock label="Positions counted" value={result.positions.length} />
        <MetricBlock label="Result status" value={result.resultStatus} />
      </div>

      <div className="result-detail-reveal grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
        {[
          ['snapshot', 'Generate snapshot', FileText],
          [result.resultStatus === 'Published' ? 'unpublish' : 'publish', result.resultStatus === 'Published' ? 'Unpublish result' : 'Publish result', FileText],
          ['archive', 'Archive result', Archive],
          ['download-pdf', 'Download PDF', Download],
          ['download-csv', 'Download CSV', Download],
          ['print', 'Print result', Printer],
        ].map(([value, label, Icon]) => (
          <button className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0b2d63] px-4 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#08204b] xl:col-span-1" key={value} onClick={() => setAction(value)} type="button">
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {feedback ? (
        <div className="result-detail-reveal rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          <div className="flex items-center justify-between gap-4">
            <span>{feedback}</span>
            <button className="text-emerald-900/70 hover:text-emerald-950" onClick={() => setFeedback(null)} type="button">Dismiss</button>
          </div>
        </div>
      ) : null}

      <div className="result-detail-reveal grid gap-4 xl:grid-cols-3">
        {result.positions.map((position) => <WinnerCard key={position.id} position={position} />)}
      </div>

      <div className="result-detail-reveal grid gap-6 xl:grid-cols-2">
        <VoteDistributionChart position={result.positions[0]} />
        <TurnoutPieChart data={result.turnoutBreakdown} />
        <DepartmentParticipationChart data={result.departmentParticipation} />
        <PositionComparisonChart data={result.positionComparison} />
      </div>

      <div className="result-detail-reveal grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          {result.positions.map((position) => <PositionResultCard key={position.id} position={position} />)}
        </div>

        <SectionCard className="rounded-lg" title="Publication history" description="Supabase snapshot publication and audit activity.">
          <div className="space-y-3">
            {result.publicationHistory.length ? result.publicationHistory.map((item) => (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3" key={`${item.label}-${item.at}`}>
                <p className="text-sm font-black text-slate-950">{item.label}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {new Date(item.at).toLocaleString()} / {item.by}
                </p>
              </div>
            )) : (
              <p className="text-sm font-semibold text-slate-500">No publication activity has been recorded yet.</p>
            )}
          </div>
        </SectionCard>
      </div>

      <ResultActionModal
        action={action}
        isOpen={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={confirmAction}
        result={result}
      />
    </div>
  );
}
