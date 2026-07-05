import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, LayoutGrid, Plus, Search } from 'lucide-react';
import PositionCard from '@/components/admin/positions/PositionCard';
import PositionStatsCards from '@/components/admin/positions/PositionStatsCards';
import PositionsTable from '@/components/admin/tables/positions/PositionsTable';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useAdminPositions } from '@/hooks/queries/useAdminPositions.js';

const statusFilters = [
  ['all', 'All'],
  ['active', 'Active'],
  ['inactive', 'Inactive'],
];
const sortOptions = [
  { label: 'Order ascending', value: 'asc' },
  { label: 'Order descending', value: 'desc' },
];

export default function PositionsManagementPage() {
  const { electionId } = useParams();
  const rootRef = useRef(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const { data, error, isFetching, isLoading } = useAdminPositions(electionId, {
    search: query,
    sortOrder,
    status: statusFilter,
  });
  const election = data?.election;
  const positions = data?.positions || [];

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.positions-reveal',
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  return (
    <div className="space-y-7" ref={rootRef}>
      <Link
        to={`/admin/elections/${electionId}`}
        className="inline-flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0b2d63]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Election
      </Link>

      <div className="positions-reveal">
        <PageHeader
          eyebrow="Election Positions"
          title="Position Management"
          description={`Configure offices, seat limits, ballot order, and eligibility rules for ${election?.title || 'this election'}.`}
          action={
            <Link
              to={`/admin/elections/${electionId}/positions/create`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#0b2d63] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-[#08204b]"
            >
              <Plus className="h-4 w-4" />
              Create Position
            </Link>
          }
          meta={
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <StatusBadge status={`${positions.length} positions`} showDot={false} />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-black text-[#0b2d63] shadow-sm">
                <LayoutGrid size={13} />
                Ordered ballot structure
              </span>
            </div>
          }
        />
      </div>

      <div className="positions-reveal">
        <PositionStatsCards positions={positions} />
      </div>

      {error && (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load positions"
          description={error.message || 'Supabase could not return positions for this election.'}
        />
      )}

      <SectionCard
        className="positions-reveal"
        contentClassName="p-0"
        description="Search, filter, and review all positions attached to this election."
        title="Positions Directory"
      >
        <div className="border-b border-slate-100/80 p-4 sm:p-5">
          <div className="grid gap-3 xl:grid-cols-[1fr_auto_auto] xl:items-center">
            <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search positions by title, slug, or responsibility"
                type="search"
                value={query}
              />
            </label>

            <div className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1 shadow-sm">
              {statusFilters.map(([value, label]) => (
                <button
                  className={`min-h-10 shrink-0 rounded-xl px-3 text-sm font-black transition ${
                    statusFilter === value
                      ? 'bg-[#0b2d63] text-white shadow-md shadow-blue-950/10'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-[#0b2d63]'
                  }`}
                  key={value}
                  onClick={() => setStatusFilter(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              className="min-h-12 rounded-2xl border border-slate-200/80 bg-white px-4 text-sm font-black text-slate-700 shadow-sm outline-none"
              onChange={(event) => setSortOrder(event.target.value)}
              value={sortOrder}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-5">
            <SkeletonLoader variant="table" />
          </div>
        ) : (
          <>
            <div className="hidden xl:block">
              <PositionsTable electionId={electionId} positions={positions} isFetching={isFetching} />
            </div>
            <div className="grid gap-4 p-5 xl:hidden">
              {positions.length ? (
                positions.map((position) => (
                  <PositionCard electionId={electionId} key={position.id} position={position} />
                ))
              ) : (
                <PositionsTable electionId={electionId} positions={positions} />
              )}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
