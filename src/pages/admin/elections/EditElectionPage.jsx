import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarDays } from 'lucide-react';
import CreateElectionForm from '@/components/admin/forms/elections/CreateElectionForm';
import { EmptyState, PageHeader, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useAdminElectionDetails } from '@/hooks/queries/useAdminElectionDetails.js';
import { ROUTES } from '@/constants/routes';

export default function EditElectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: election, error, isLoading } = useAdminElectionDetails(id);

  if (isLoading) {
    return (
      <div className="space-y-7">
        <SkeletonLoader variant="card" />
        <SkeletonLoader variant="card" className="min-h-[32rem]" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load election"
        description={error.message || 'Supabase could not load this election for editing.'}
      />
    );
  }

  if (!election) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Election not found"
        description="This election record does not exist or your admin account cannot access it."
      />
    );
  }

  return (
    <div className="space-y-7">
      <Link
        to={id ? ROUTES.admin.electionDetails(id) : ROUTES.admin.elections}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Election
      </Link>

      <PageHeader
        eyebrow="Election Administration"
        title="Edit Election Settings"
        description="Update the election identity and timing while preserving the wider administrative workflow."
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status="Settings review" showDot={false} />
            {election?.status ? <StatusBadge status={election.status} /> : null}
          </div>
        }
      />

      <CreateElectionForm
        defaultValues={election}
        mode="edit"
        onSuccess={() => {
          navigate(ROUTES.admin.elections);
        }}
      />
    </div>
  );
}
