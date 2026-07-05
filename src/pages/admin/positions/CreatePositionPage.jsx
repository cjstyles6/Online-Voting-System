import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import PositionForm from '@/components/admin/forms/positions/PositionForm';
import { EmptyState, PageHeader, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useToast } from '@/components/ui/Toast.jsx';
import { useCreatePosition } from '@/hooks/mutations/useCreatePosition.js';
import { useAdminPositions } from '@/hooks/queries/useAdminPositions.js';

export default function CreatePositionPage() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitError, setSubmitError] = useState('');
  const { data, error, isLoading } = useAdminPositions(electionId);
  const createPosition = useCreatePosition(electionId);
  const election = data?.election;
  const positions = data?.positions || [];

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
        title="Unable to prepare position form"
        description={error.message || 'Supabase could not load the parent election.'}
      />
    );
  }

  if (!election) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Election not found"
        description="This election does not exist or your admin account cannot access it."
      />
    );
  }

  return (
    <div className="space-y-7">
      <Link
        to={`/admin/elections/${electionId}/positions`}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Positions
      </Link>

      <PageHeader
        eyebrow="Election Position"
        title="Create Position"
        description={`Add a new ballot office to ${election?.title || 'this election'}.`}
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status="Supabase workflow" showDot={false} />
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
              <ShieldCheck size={13} />
              Admin protected
            </span>
          </div>
        }
      />

      <PositionForm
        defaultValues={{ displayOrder: positions.length + 1 }}
        submitError={submitError}
        onSubmit={async (values) => {
          setSubmitError('');
          try {
            const position = await createPosition.mutateAsync(values);
            showToast({
              message: 'The position was created in Supabase and attached to this election.',
              title: 'Position created',
              type: 'success',
            });
            navigate(`/admin/elections/${electionId}/positions/${position.id}`);
          } catch (submitErrorValue) {
            const message = submitErrorValue?.message || 'Unable to create this position.';
            setSubmitError(message);
            showToast({
              message,
              title: 'Position creation failed',
              type: 'error',
            });
          }
        }}
      />
    </div>
  );
}
