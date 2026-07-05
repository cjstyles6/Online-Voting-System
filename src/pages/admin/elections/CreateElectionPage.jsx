import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CreateElectionForm from '@/components/admin/forms/elections/CreateElectionForm';
import { PageHeader, StatusBadge } from '@/components/admin/ui';
import { ROUTES } from '@/constants/routes';

export default function CreateElectionPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-7">
      <Link
        to={ROUTES.admin.elections}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Elections Hub
      </Link>

      <PageHeader
        eyebrow="Election Administration"
        title="Create New Election"
        description="Set up the official election draft, timeline, and core voting context before adding positions and candidates."
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status="Draft workflow" showDot={false} />
            <span className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
              Admin protected
            </span>
          </div>
        }
      />

      <CreateElectionForm
        onSuccess={() => {
          navigate(ROUTES.admin.elections);
        }}
      />
    </div>
  );
}
