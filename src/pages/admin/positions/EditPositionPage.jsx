import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ListChecks, ShieldCheck } from 'lucide-react';
import PositionForm from '@/components/admin/forms/positions/PositionForm';
import { EmptyState, PageHeader, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useAdminPositionDetails } from '@/hooks/queries/useAdminPositionDetails.js';
import { useUpdatePosition } from '@/hooks/mutations/useUpdatePosition.js';

export default function EditPositionPage() {
  const { electionId, positionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitError, setSubmitError] = useState('');
  const { data, error, isLoading } = useAdminPositionDetails(electionId, positionId);
  const updatePosition = useUpdatePosition(electionId, positionId);
  const election = data?.election;
  const position = data?.position;

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader variant="card" />
        <SkeletonLoader variant="card" className="min-h-[30rem]" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load position"
        description={error.message || 'Supabase could not load this position for editing.'}
      />
    );
  }

  if (!position) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Position not found"
        description="This position does not exist for the selected election."
        action={
          <Link className="text-sm font-black text-[#0b2d63]" to={`/admin/elections/${electionId}/positions`}>
            Back to positions
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-7">
      <Link
        to={`/admin/elections/${electionId}/positions/${positionId}`}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Position
      </Link>

      <PageHeader
        eyebrow="Election Position"
        title={`Edit ${position.title}`}
        description={`Update this ballot office for ${election?.title || 'this election'}.`}
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status="Edit mode" showDot={false} />
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
              <ShieldCheck size={13} />
              Admin protected
            </span>
          </div>
        }
      />

      <PositionForm
        defaultValues={position}
        mode="edit"
        submitError={submitError}
        onSubmit={async (values) => {
          setSubmitError('');
          try {
            const updatedPosition = await updatePosition.mutateAsync(values);
            showToast({
              message: 'The position settings were updated in Supabase.',
              title: 'Position updated',
              type: 'success',
            });
            navigate(`/admin/elections/${electionId}/positions/${updatedPosition.id}`);
          } catch (submitErrorValue) {
            const message = submitErrorValue?.message || 'Unable to update this position.';
            setSubmitError(message);
            showToast({
              message,
              title: 'Position update failed',
              type: 'error',
            });
          }
        }}
      />
    </div>
  );
}
