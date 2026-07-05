import { motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import PositionStatusBadge from '@/components/admin/positions/PositionStatusBadge';
import PositionActionMenu from '@/components/admin/positions/PositionActionMenu';

function formatDateTime(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function PositionsTable({ electionId, positions = [], isFetching = false }) {
  if (!positions.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={MoreVertical}
          title="No positions found"
          description="Try a different search or create a new position for this election."
        />
      </div>
    );
  }

  return (
    <div className={`w-full overflow-x-auto transition ${isFetching ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[1180px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">Position</th>
            <th className="px-5 py-4 font-black">Seats</th>
            <th className="px-5 py-4 font-black">Candidates</th>
            <th className="px-5 py-4 font-black">Votes</th>
            <th className="px-5 py-4 font-black">Order</th>
            <th className="px-5 py-4 font-black">Status</th>
            <th className="px-5 py-4 font-black">Updated</th>
            <th className="px-5 py-4 text-right font-black">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {positions.map((position, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
              initial={{ opacity: 0, y: 10 }}
              key={position.id}
              transition={{ duration: 0.22, delay: index * 0.025 }}
            >
              <td className="px-5 py-4">
                <div className="max-w-sm font-black text-slate-950">{position.title}</div>
                <div className="mt-1 line-clamp-1 text-xs font-semibold text-slate-500">{position.slug}</div>
                <div className="mt-1 line-clamp-1 text-xs font-semibold text-slate-400">{position.description}</div>
              </td>
              <td className="px-5 py-4 text-sm font-black text-slate-800">
                {position.seats} seat(s)
                <p className="mt-1 text-xs font-semibold text-slate-400">Max {position.maxCandidates}</p>
              </td>
              <td className="px-5 py-4 text-sm font-black text-slate-800">
                {position.candidateCount}
                <p className="mt-1 text-xs font-semibold text-slate-400">{position.approvedCandidateCount} approved</p>
              </td>
              <td className="px-5 py-4 text-sm font-black text-slate-800">
                {position.voteCount}
                <p className="mt-1 text-xs font-semibold text-slate-400">{position.rejectedCandidateCount} rejected</p>
              </td>
              <td className="px-5 py-4">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
                  {position.displayOrder}
                </span>
              </td>
              <td className="px-5 py-4">
                <PositionStatusBadge isActive={position.isActive} />
              </td>
              <td className="px-5 py-4 text-xs font-semibold text-slate-500">
                <div>Created {formatDateTime(position.createdAt)}</div>
                <div className="mt-1">Updated {formatDateTime(position.updatedAt)}</div>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-1 text-slate-400">
                  <PositionActionMenu electionId={electionId} position={position} />
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
