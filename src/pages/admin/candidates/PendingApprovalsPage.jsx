import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, Clock3 } from 'lucide-react';
import CandidateStatusBadge from '@/components/admin/candidates/CandidateStatusBadge';
import ApprovalActionModal from '@/components/admin/modals/candidates/ApprovalActionModal';
import RejectionModal from '@/components/admin/modals/candidates/RejectionModal';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminCandidates } from '@/hooks/queries/useAdminCandidates.js';
import { useApproveCandidate } from '@/hooks/mutations/useApproveCandidate.js';
import { useRejectCandidate } from '@/hooks/mutations/useRejectCandidate.js';
import { useUpdateCandidateStatus } from '@/hooks/mutations/useUpdateCandidateStatus.js';

export default function PendingApprovalsPage() {
  const rootRef = useRef(null);
  const { showToast } = useToast();
  const [actionState, setActionState] = useState({ action: null, candidate: null });
  const [rejectionCandidate, setRejectionCandidate] = useState(null);
  const { data, error, isLoading } = useAdminCandidates({ status: 'Pending' });
  const approveCandidate = useApproveCandidate();
  const rejectCandidateMutation = useRejectCandidate();
  const updateCandidateStatus = useUpdateCandidateStatus();
  const pendingCandidates = data?.candidates || [];

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.queue-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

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
      showToast({
        message: `${updated.fullName} is now ${updated.status.toLowerCase()}.`,
        title: 'Candidate updated',
        type: 'success',
      });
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
      showToast({
        message: `${updated.fullName} was rejected with a recorded reason.`,
        title: 'Candidate rejected',
        type: 'success',
      });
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
      <Link
        className="queue-reveal inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
        to="/admin/candidates"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Candidates
      </Link>

      <div className="queue-reveal">
        <PageHeader
          eyebrow="Candidate Approvals"
          title="Approval Queue"
          description="Prioritize new submissions, inspect readiness signals, and make quick candidate decisions."
        />
      </div>

      <SectionCard
        className="queue-reveal rounded-lg"
        contentClassName="p-0"
        description="New candidate submissions awaiting administrator action."
        title="Pending submissions"
      >
        {error ? (
          <div className="p-6">
            <EmptyState
              icon={AlertCircle}
              title="Unable to load pending candidates"
              description={error.message || 'Supabase could not return pending candidate applications.'}
            />
          </div>
        ) : isLoading ? (
          <div className="p-5">
            <SkeletonLoader variant="table" />
          </div>
        ) : (
        <div className="divide-y divide-slate-100/90">
          {pendingCandidates.map((candidate, index) => (
            <article className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center" key={candidate.id}>
              <div className="flex gap-4">
                <img alt={candidate.fullName} className="h-14 w-14 rounded-lg object-cover" src={candidate.imageUrl} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <CandidateStatusBadge status={candidate.status} />
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-black ${
                        candidate.priority === 'High'
                          ? 'bg-red-50 text-red-700'
                          : candidate.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-50 text-slate-600'
                      }`}
                    >
                      {candidate.priority} priority
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-black text-slate-950">{candidate.fullName}</h3>
                  <p className="mt-1 text-sm font-bold text-[#0b2d63]">{candidate.position}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{candidate.election}</p>
                  <p className="mt-2 line-clamp-2 text-sm font-medium leading-6 text-slate-500">{candidate.manifesto}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-500">
                    <Clock3 size={14} />
                    Submitted {new Date(candidate.submittedAt).toLocaleString()}
                    <span className="text-slate-300">/</span>
                    Queue #{index + 1}
                  </div>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 lg:w-[28rem]">
                <button
                  className="min-h-11 rounded-lg bg-[#0b2d63] px-4 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#08204b]"
                  onClick={() => setActionState({ action: 'approve', candidate })}
                  type="button"
                >
                  Approve
                </button>
                <button
                  className="min-h-11 rounded-lg bg-amber-50 px-4 text-sm font-black text-amber-700 transition hover:bg-amber-100"
                  onClick={() => setActionState({ action: 'review', candidate })}
                  type="button"
                >
                  Review
                </button>
                <button
                  className="min-h-11 rounded-lg bg-red-50 px-4 text-sm font-black text-red-700 transition hover:bg-red-100"
                  onClick={() => setRejectionCandidate(candidate)}
                  type="button"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}

          {!pendingCandidates.length ? (
            <div className="p-8 text-center">
              <p className="text-lg font-black text-slate-950">No pending approvals</p>
              <p className="mt-2 text-sm font-medium text-slate-500">All submitted candidate applications have been handled.</p>
            </div>
          ) : null}
        </div>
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
