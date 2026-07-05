import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, MoreVertical } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import CandidateActionMenu from '@/components/admin/candidates/CandidateActionMenu';
import CandidateStatusBadge from '@/components/admin/candidates/CandidateStatusBadge';

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export default function CandidatesTable({ candidates = [], isFetching = false, onAction }) {
  if (!candidates.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={MoreVertical}
          title="No candidates found"
          description="Try another search, status, election, position, or department filter."
        />
      </div>
    );
  }

  return (
    <div className={`w-full overflow-x-auto transition ${isFetching ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[1280px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">Candidate</th>
            <th className="px-5 py-4 font-black">Election</th>
            <th className="px-5 py-4 font-black">Position</th>
            <th className="px-5 py-4 font-black">Department</th>
            <th className="px-5 py-4 font-black">Status</th>
            <th className="px-5 py-4 font-black">Dates</th>
            <th className="px-5 py-4 font-black">Decision</th>
            <th className="px-5 py-4 text-right font-black">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {candidates.map((candidate, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
              initial={{ opacity: 0, y: 10 }}
              key={candidate.id}
              transition={{ duration: 0.22, delay: index * 0.025 }}
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <img alt={candidate.fullName} className="h-11 w-11 rounded-lg object-cover" src={candidate.imageUrl} />
                  <div>
                    <div className="font-black text-slate-950">{candidate.fullName}</div>
                    <div className="mt-1 text-xs font-bold text-[#0b2d63]">{candidate.slogan}</div>
                    <div className="mt-1 line-clamp-1 max-w-xs text-xs font-semibold text-slate-500">
                      {candidate.manifesto}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-400">{candidate.studentNumber || 'No student number'}</div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">{candidate.election}</td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">{candidate.position}</td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">
                {candidate.department}
                <p className="mt-1 text-xs font-semibold text-slate-400">{candidate.level} Level</p>
              </td>
              <td className="px-5 py-4">
                <CandidateStatusBadge status={candidate.status} />
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                <div>Submitted {formatDate(candidate.submittedAt)}</div>
                <div className="mt-1 text-xs text-slate-400">Approved {formatDate(candidate.approvedAt)}</div>
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                {candidate.rejectionReason ? (
                  <p className="line-clamp-2 max-w-xs text-xs font-bold text-red-600">{candidate.rejectionReason}</p>
                ) : (
                  <span className="text-xs font-bold text-slate-400">No rejection reason</span>
                )}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-1 text-slate-400">
                  <Link
                    aria-label={`View ${candidate.fullName}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm"
                    to={`/admin/candidates/${candidate.id}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <CandidateActionMenu candidate={candidate} onAction={onAction} />
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
