import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, ExternalLink, UserRound } from 'lucide-react';
import CandidateProfileHeader from '@/components/admin/candidates/CandidateProfileHeader';
import ApprovalActionModal from '@/components/admin/modals/candidates/ApprovalActionModal';
import RejectionModal from '@/components/admin/modals/candidates/RejectionModal';
import { EmptyState, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminCandidateDetails } from '@/hooks/queries/useAdminCandidateDetails.js';
import { useApproveCandidate } from '@/hooks/mutations/useApproveCandidate.js';
import { useRejectCandidate } from '@/hooks/mutations/useRejectCandidate.js';
import { useUpdateCandidateStatus } from '@/hooks/mutations/useUpdateCandidateStatus.js';

function MetricBlock({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function CandidateDetailsPage() {
  const { candidateId } = useParams();
  const rootRef = useRef(null);
  const { showToast } = useToast();
  const [actionState, setActionState] = useState({ action: null });
  const [isRejecting, setIsRejecting] = useState(false);
  const { data, error, isLoading } = useAdminCandidateDetails(candidateId);
  const approveCandidate = useApproveCandidate();
  const rejectCandidateMutation = useRejectCandidate();
  const updateCandidateStatus = useUpdateCandidateStatus();
  const candidate = data?.candidate;

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.candidate-detail-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, [candidate?.id]);

  async function updateStatus(status) {
    if (!candidate) {
      return;
    }

    try {
      const updated =
        status === 'Approved'
          ? await approveCandidate.mutateAsync(candidate.id)
          : await updateCandidateStatus.mutateAsync({ candidateId: candidate.id, status });
      showToast({
        message: `${updated.fullName} is now ${updated.status.toLowerCase()}.`,
        title: 'Candidate updated',
        type: 'success',
      });
      setActionState({ action: null });
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to update this candidate.',
        title: 'Candidate action failed',
        type: 'error',
      });
    }
  }

  async function rejectCandidate(reason) {
    if (!candidate) {
      return;
    }

    try {
      const updated = await rejectCandidateMutation.mutateAsync({ candidateId: candidate.id, reason });
      showToast({
        message: `${updated.fullName} was rejected with a recorded reason.`,
        title: 'Candidate rejected',
        type: 'success',
      });
      setIsRejecting(false);
    } catch (actionError) {
      showToast({
        message: actionError?.message || 'Unable to reject this candidate.',
        title: 'Candidate rejection failed',
        type: 'error',
      });
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader variant="card" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonLoader variant="card" key={index} />
          ))}
        </div>
        <SkeletonLoader variant="card" className="min-h-80" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load candidate"
        description={error.message || 'Supabase could not return this candidate record.'}
      />
    );
  }

  if (!candidate) {
    return (
      <div className="space-y-6">
        <Link className="inline-flex items-center gap-2 text-sm font-black text-slate-500" to="/admin/candidates">
          <ArrowLeft className="h-4 w-4" />
          Back to Candidates
        </Link>
        <EmptyState icon={UserRound} title="Candidate not found" description="This candidate record is not available." />
      </div>
    );
  }

  return (
    <div className="space-y-7" ref={rootRef}>
      <Link
        className="candidate-detail-reveal inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
        to="/admin/candidates"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Candidates
      </Link>

      <div className="candidate-detail-reveal">
        <CandidateProfileHeader candidate={candidate} />
      </div>

      <div className="candidate-detail-reveal grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricBlock label="Student number" value={candidate.studentNumber || 'Not set'} />
        <MetricBlock label="Profile completion" value={`${candidate.profileCompletion}%`} />
        <MetricBlock label="Submitted" value={formatDate(candidate.submittedAt)} />
        <MetricBlock label="Approved" value={formatDate(candidate.approvedAt)} />
      </div>

      <div className="candidate-detail-reveal grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard className="rounded-lg" title="Manifesto" description="Candidate statement submitted for voter review.">
          <p className="text-sm font-medium leading-7 text-slate-600">{candidate.manifesto}</p>
          <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50/75 p-4">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/70">Campaign slogan</p>
            <p className="mt-2 text-lg font-black text-slate-950">{candidate.slogan}</p>
          </div>
          {candidate.rejectionReason ? (
            <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-red-600/80">Rejection reason</p>
              <p className="mt-2 text-sm font-bold leading-6 text-red-700">{candidate.rejectionReason}</p>
            </div>
          ) : null}
        </SectionCard>

        <SectionCard className="rounded-lg" title="Approval actions" description="Update the candidate decision state.">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['approve', 'Approve candidate'],
              ['review', 'Put under review'],
              ['withdraw', 'Withdraw candidate'],
            ].map(([action, label]) => (
              <button
                className="min-h-11 rounded-lg bg-[#0b2d63] px-4 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#08204b]"
                key={action}
                onClick={() => setActionState({ action })}
                type="button"
              >
                {label}
              </button>
            ))}
            <button
              className="min-h-11 rounded-lg bg-red-50 px-4 text-sm font-black text-red-700 transition hover:bg-red-100 sm:col-span-2"
              onClick={() => setIsRejecting(true)}
              type="button"
            >
              Reject candidate
            </button>
          </div>
        </SectionCard>
      </div>

      <div className="candidate-detail-reveal grid gap-6 xl:grid-cols-3">
        <SectionCard className="rounded-lg xl:col-span-2" title="Election and position" description="Where this candidate appears in the election structure.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricBlock label="Election" value={candidate.election} />
            <MetricBlock label="Position" value={candidate.position} />
            <MetricBlock label="Department" value={candidate.department} />
            <MetricBlock label="Level" value={`${candidate.level} Level`} />
          </div>
        </SectionCard>

        <SectionCard className="rounded-lg" title="Profile and contact" description="Student profile details for administrative review.">
          <div className="space-y-3">
            {[candidate.email, candidate.phone, candidate.socials.website, candidate.socials.instagram, candidate.socials.x]
              .filter(Boolean)
              .map((item) => (
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700" key={item}>
                  <span>{item}</span>
                  <ExternalLink size={14} className="text-slate-400" />
                </div>
              ))}
          </div>
        </SectionCard>
      </div>

      <div className="candidate-detail-reveal grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard className="rounded-lg" title="Campaign image" description="Uploaded visual asset for campaign review.">
          <img
            alt={`${candidate.fullName} campaign`}
            className="aspect-video w-full rounded-lg object-cover shadow-sm"
            src={candidate.campaignImageUrl}
          />
        </SectionCard>

        <SectionCard className="rounded-lg" title="Approval history" description="Decision history and activity timeline.">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              {(data.auditActivity?.length ? data.auditActivity : candidate.approvalHistory).map((item) => (
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3" key={`${item.action || item.label}-${item.createdAt || item.at}`}>
                  <p className="text-sm font-black text-slate-950">{item.action || item.label}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {formatDate(item.createdAt || item.at)} / {item.by || 'Election Admin'}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {(candidate.activity.length ? candidate.activity : ['No recent candidate activity']).map((item) => (
                <div className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-slate-700 shadow-sm" key={item}>
                  {item}
                </div>
              ))}
              <StatusBadge status={candidate.verification?.status || 'verification pending'} showDot={false} className="capitalize" />
            </div>
          </div>
        </SectionCard>
      </div>

      <ApprovalActionModal
        action={actionState.action}
        candidate={candidate}
        isOpen={Boolean(actionState.action)}
        onClose={() => setActionState({ action: null })}
        onConfirm={(status) => updateStatus(status)}
      />
      <RejectionModal
        candidate={candidate}
        isOpen={isRejecting}
        onClose={() => setIsRejecting(false)}
        onReject={rejectCandidate}
      />
    </div>
  );
}
