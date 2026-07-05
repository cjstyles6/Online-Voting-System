import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { AlertCircle, LayoutGrid, List, Search } from 'lucide-react';
import CandidateCard from '@/components/admin/candidates/CandidateCard';
import CandidateStatsCards from '@/components/admin/candidates/CandidateStatsCards';
import ApprovalActionModal from '@/components/admin/modals/candidates/ApprovalActionModal';
import RejectionModal from '@/components/admin/modals/candidates/RejectionModal';
import CandidatesTable from '@/components/admin/tables/candidates/CandidatesTable';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminCandidates } from '@/hooks/queries/useAdminCandidates.js';
import { useApproveCandidate } from '@/hooks/mutations/useApproveCandidate.js';
import { useRejectCandidate } from '@/hooks/mutations/useRejectCandidate.js';
import { useUpdateCandidateStatus } from '@/hooks/mutations/useUpdateCandidateStatus.js';

const allFilter = 'All';
const candidateStatuses = ['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Withdrawn'];

export default function CandidatesManagementPage({ statusScope }) {
  const rootRef = useRef(null);
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(statusScope || allFilter);
  const [electionFilter, setElectionFilter] = useState(allFilter);
  const [positionFilter, setPositionFilter] = useState(allFilter);
  const [departmentFilter, setDepartmentFilter] = useState(allFilter);
  const [viewMode, setViewMode] = useState('table');
  const [actionState, setActionState] = useState({ action: null, candidate: null });
  const [rejectionCandidate, setRejectionCandidate] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const approveCandidate = useApproveCandidate();
  const rejectCandidateMutation = useRejectCandidate();
  const updateCandidateStatus = useUpdateCandidateStatus();
  const { data, error, isFetching, isLoading } = useAdminCandidates({
    department: departmentFilter,
    election: electionFilter,
    position: positionFilter,
    search: query,
    status: statusFilter,
  });
  const candidates = data?.candidates || [];
  const options = data?.filters || { departments: [], elections: [], positions: [] };
  const statistics = data?.statistics;

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidates-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  function openAction(action, candidate) {
    if (action === 'reject') {
      setRejectionCandidate(candidate);
      return;
    }

    setActionState({ action, candidate });
  }

  async function confirmStatus(status) {
    if (!actionState.candidate) {
      return;
    }

    try {
      const candidateId = actionState.candidate.id;
      const updated =
        status === 'Approved'
          ? await approveCandidate.mutateAsync(candidateId)
          : await updateCandidateStatus.mutateAsync({ candidateId, status });
      const message = `${updated.fullName} is now ${updated.status.toLowerCase()}.`;
      setFeedback(message);
      showToast({ message, title: 'Candidate updated', type: 'success' });
      setActionState({ action: null, candidate: null });
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to update this candidate.',
        title: 'Candidate action failed',
        type: 'error',
      });
    }
  }

  async function rejectCandidate(reason) {
    if (!rejectionCandidate) {
      return;
    }

    try {
      const updated = await rejectCandidateMutation.mutateAsync({ candidateId: rejectionCandidate.id, reason });
      const message = `${updated.fullName} was rejected with a recorded reason.`;
      setFeedback(message);
      showToast({ message, title: 'Candidate rejected', type: 'success' });
      setRejectionCandidate(null);
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to reject this candidate.',
        title: 'Candidate rejection failed',
        type: 'error',
      });
    }
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="candidates-reveal">
        <PageHeader
          eyebrow="Candidate Administration"
          title={statusScope ? `${statusScope} Candidates` : 'Candidate Management'}
          description="Review applications, validate campaign profiles, and keep every candidate decision auditable."
          meta={
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <StatusBadge status={`${candidates.length} visible`} showDot={false} />
              <Link
                className="rounded-full bg-white/70 px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm transition hover:bg-white"
                to="/admin/candidates/pending"
              >
                Approval queue
              </Link>
            </div>
          }
        />
      </div>

      <div className="candidates-reveal">
        <CandidateStatsCards candidates={candidates} statistics={statistics} />
      </div>

      {error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load candidates"
          description={error.message || 'Supabase could not return candidate records.'}
        />
      ) : null}

      <AnimatePresence>
        {feedback ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="candidates-reveal rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800"
            exit={{ opacity: 0, y: -8 }}
            initial={{ opacity: 0, y: -8 }}
          >
            <div className="flex items-center justify-between gap-4">
              <span>{feedback}</span>
              <button className="text-emerald-900/70 hover:text-emerald-950" onClick={() => setFeedback(null)} type="button">
                Dismiss
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SectionCard
        className="candidates-reveal rounded-lg"
        contentClassName="p-0"
        description="Search, filter, and act on candidate submissions across all election cycles."
        title="Candidate Directory"
      >
        <div className="border-b border-slate-100/80 p-4 sm:p-5">
          <div className="grid gap-3 xl:grid-cols-[1fr_auto] xl:items-center">
            <label className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search candidates, departments, positions, or manifesto text"
                type="search"
                value={query}
              />
            </label>

            <div className="flex rounded-lg border border-slate-200/80 bg-white p-1 shadow-sm">
              {[
                { label: 'Table', value: 'table', icon: List },
                { label: 'Grid', value: 'grid', icon: LayoutGrid },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    className={`flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-black transition ${
                      viewMode === item.value
                        ? 'bg-[#0b2d63] text-white shadow-md shadow-blue-950/10'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-[#0b2d63]'
                    }`}
                    key={item.value}
                    onClick={() => setViewMode(item.value)}
                    type="button"
                  >
                    <Icon size={15} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              {[allFilter, ...candidateStatuses].map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setElectionFilter(event.target.value)} value={electionFilter}>
              {[allFilter, ...options.elections].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setPositionFilter(event.target.value)} value={positionFilter}>
              {[allFilter, ...options.positions].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <select className="min-h-11 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setDepartmentFilter(event.target.value)} value={departmentFilter}>
              {[allFilter, ...options.departments].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-5">
            <SkeletonLoader variant="table" />
          </div>
        ) : viewMode === 'table' ? (
          <CandidatesTable candidates={candidates} isFetching={isFetching} onAction={openAction} />
        ) : (
          <motion.div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3" layout>
            {candidates.map((candidate) => (
              <CandidateCard candidate={candidate} key={candidate.id} onAction={openAction} />
            ))}
            {!candidates.length ? <CandidatesTable candidates={candidates} /> : null}
          </motion.div>
        )}
      </SectionCard>

      <ApprovalActionModal
        action={actionState.action}
        candidate={actionState.candidate}
        isOpen={Boolean(actionState.candidate)}
        onClose={() => setActionState({ action: null, candidate: null })}
        onConfirm={confirmStatus}
      />
      <RejectionModal
        candidate={rejectionCandidate}
        isOpen={Boolean(rejectionCandidate)}
        onClose={() => setRejectionCandidate(null)}
        onReject={rejectCandidate}
      />
    </div>
  );
}
