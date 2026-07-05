import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, Eye, FileText, MoreVertical } from 'lucide-react';
import { EmptyState } from '@/components/admin/ui';
import ResultStatusBadge from '@/components/admin/results/ResultStatusBadge';

export default function ResultsTable({ onAction, results = [] }) {
  if (!results.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={MoreVertical}
          title="No result records found"
          description="Try a different election search, session, or publication status."
        />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-left">
        <thead className="border-b border-slate-100/90 bg-slate-50/78 text-xs uppercase tracking-[0.14em] text-slate-500">
          <tr>
            <th className="px-5 py-4 font-black">Election</th>
            <th className="px-5 py-4 font-black">Session</th>
            <th className="px-5 py-4 font-black">Votes</th>
            <th className="px-5 py-4 font-black">Turnout</th>
            <th className="px-5 py-4 font-black">Status</th>
            <th className="px-5 py-4 font-black">Published</th>
            <th className="px-5 py-4 text-right font-black">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/90">
          {results.map((result, index) => (
            <motion.tr
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/35 transition-colors hover:bg-blue-50/45"
              initial={{ opacity: 0, y: 10 }}
              key={result.id}
              transition={{ duration: 0.22, delay: index * 0.025 }}
            >
              <td className="px-5 py-4">
                <Link className="font-black text-slate-950 transition hover:text-[#0b2d63]" to={`/admin/results/${result.id}`}>
                  {result.title}
                </Link>
                <p className="mt-1 text-xs font-semibold text-slate-500">{result.electionStatus}</p>
              </td>
              <td className="px-5 py-4 text-sm font-bold text-slate-700">{result.session}</td>
              <td className="px-5 py-4 text-sm font-black text-slate-800">{result.totalVotes.toLocaleString()}</td>
              <td className="px-5 py-4">
                <div className="flex min-w-36 items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-[#0b2d63]" style={{ width: `${Math.min(result.turnout, 100)}%` }} />
                  </div>
                  <span className="w-12 text-right text-sm font-black text-slate-800">{result.turnout}%</span>
                </div>
              </td>
              <td className="px-5 py-4">
                <ResultStatusBadge status={result.resultStatus} />
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                {result.publishedAt ? new Date(result.publishedAt).toLocaleDateString() : 'Not published'}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-1 text-slate-400">
                  <Link aria-label={`View ${result.title}`} className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-white hover:text-[#0b2d63] hover:shadow-sm" to={`/admin/results/${result.id}`}>
                    <Eye className="h-4 w-4" />
                  </Link>
                  <button aria-label="Publish result" className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-emerald-50 hover:text-emerald-700" onClick={() => onAction?.(result.resultStatus === 'Published' ? 'unpublish' : 'publish', result)} type="button">
                    <FileText className="h-4 w-4" />
                  </button>
                  <button aria-label="Export result" className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-blue-50 hover:text-[#0b2d63]" onClick={() => onAction?.('download-csv', result)} type="button">
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
