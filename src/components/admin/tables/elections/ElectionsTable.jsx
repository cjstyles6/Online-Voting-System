import React from 'react';
import { CalendarDays, Edit3, Eye } from 'lucide-react';
import ElectionStatusBadge from '@/components/admin/elections/ElectionStatusBadge';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/admin/ui';

function formatDateTime(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatDateRange(start, end) {
  if (!start && !end) {
    return 'Not set';
  }

  return `${formatDateTime(start)} - ${formatDateTime(end)}`;
}

export default function ElectionsTable({ elections = [], isFetching = false }) {
  if (!elections.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={CalendarDays}
          title="No elections found"
          description="Try a different search term or status filter to reveal more election records."
        />
      </div>
    );
  }

  return (
    <div className={`w-full overflow-x-auto transition ${isFetching ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[1280px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">Election Title</th>
            <th className="px-5 py-4 font-black">Session</th>
            <th className="px-5 py-4 font-black">Status</th>
            <th className="px-5 py-4 font-black">Nomination</th>
            <th className="px-5 py-4 font-black">Campaign</th>
            <th className="px-5 py-4 font-black">Voting</th>
            <th className="px-5 py-4 font-black">Stats</th>
            <th className="px-5 py-4 font-black">Updated</th>
            <th className="px-5 py-4 text-right font-black">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {elections.map((election, idx) => (
            <motion.tr
              key={election.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.025 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
            >
              <td className="px-5 py-4">
                <div className="max-w-sm font-black text-slate-950">{election.title}</div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
                  <span>{election.slug}</span>
                  <span className="text-slate-300">/</span>
                  <span>{election.type}</span>
                </div>
              </td>
              <td className="px-5 py-4">
                <span className="inline-flex rounded-md bg-white px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
                  {election.academicSession}
                </span>
              </td>
              <td className="px-5 py-4">
                <ElectionStatusBadge status={election.status} />
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                <div className="max-w-52 text-xs leading-5">{formatDateRange(election.nominationStartsAt, election.nominationEndsAt)}</div>
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                <div className="max-w-52 text-xs leading-5">{formatDateRange(election.campaignStartsAt, election.campaignEndsAt)}</div>
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                <div className="max-w-52 text-xs leading-5">{formatDateRange(election.votingStartsAt, election.votingEndsAt)}</div>
              </td>
              <td className="px-5 py-4 text-xs font-black text-slate-600">
                <div>{election.positionsCount} positions</div>
                <div className="mt-1">{election.approvedCandidatesCount} approved candidates</div>
                <div className="mt-1">{election.votesCount} votes</div>
              </td>
              <td className="px-5 py-4 text-xs font-semibold text-slate-500">
                <div>Created {formatDateTime(election.createdAt)}</div>
                <div className="mt-1">Updated {formatDateTime(election.updatedAt)}</div>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-1 text-slate-400">
                  <Link
                    to={`/admin/elections/${election.id}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm"
                    aria-label={`View ${election.title}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/admin/elections/${election.id}/edit`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm"
                    aria-label={`Edit ${election.title}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
