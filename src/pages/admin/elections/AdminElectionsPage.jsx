import React, { useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import ElectionsTable from '@/components/admin/tables/elections/ElectionsTable';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { CardTransition } from '@/components/admin/transitions';
import { useAdminElections } from '@/hooks/queries/useAdminElections.js';

const statusFilters = [
  ['all', 'All'],
  ['active', 'Active'],
  ['scheduled', 'Scheduled'],
  ['draft', 'Draft'],
  ['paused', 'Paused'],
  ['completed', 'Completed'],
  ['archived', 'Archived'],
  ['cancelled', 'Cancelled'],
];

const sortOptions = [
  ['updated_desc', 'Recently updated'],
  ['created_desc', 'Newest created'],
  ['voting_asc', 'Voting starts soon'],
  ['title_asc', 'Title A-Z'],
];

export default function AdminElectionsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updated_desc');
  const [page, setPage] = useState(1);
  const { data, error, isFetching, isLoading } = useAdminElections({
    page,
    pageSize: 10,
    search: searchTerm,
    sortBy,
    status: statusFilter,
  });
  const elections = data?.elections || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;
  const activeElections = elections.filter((election) => election.statusRaw === 'active');
  const scheduledElections = elections.filter((election) => election.statusRaw === 'scheduled');
  const draftElections = elections.filter((election) => election.statusRaw === 'draft');
  const averageTurnout = Math.round(
    elections.reduce((total, election) => total + (election.turnout || 0), 0) / Math.max(elections.length, 1),
  );

  const metrics = [
    { label: 'Total elections', value: totalCount, detail: 'all cycles' },
    { label: 'Active now', value: activeElections.length, detail: 'accepting votes' },
    { label: 'Scheduled', value: scheduledElections.length, detail: 'queued' },
    { label: 'Drafts', value: draftElections.length, detail: 'needs setup' },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Election Administration"
        title="Elections Hub"
        description="Create, monitor, and govern university elections from one polished administrative workspace."
        action={
          <Link
            to="/admin/elections/create"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0b2d63] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-[#08204b]"
          >
            <Plus className="h-4 w-4" />
            Create Election
          </Link>
        }
      />

      <section className="relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="relative">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Election operations</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Keep every ballot structured, visible, and ready for official oversight.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              Track live voting windows, scheduled cycles, candidate readiness, and publication status without leaving the admin shell.
            </p>
          </div>

          <div className="relative grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Live elections</p>
              <p className="mt-3 text-3xl font-black">{activeElections.length}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Avg turnout</p>
              <p className="mt-3 text-3xl font-black">{averageTurnout}%</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => (
          <CardTransition delay={0.02 + index * 0.03} key={metric.label}>
            <article className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.11)]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">{metric.label}</p>
              <p className="mt-4 text-3xl font-black tracking-tight text-slate-950">{metric.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{metric.detail}</p>
            </article>
          </CardTransition>
        ))}
      </div>

      <SectionCard
        title="Election Directory"
        description="Browse connected election cycles and review operational status."
        action={<StatusBadge status={`${totalCount} visible`} showDot={false} className="capitalize" />}
        contentClassName="p-0"
        className="rounded-lg"
      >
        <div className="border-b border-slate-100/80 p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
            <label className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                type="search"
                placeholder="Search by title, type, or status"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
                className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
              />
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setPage(1);
                }}
                className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-600 shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-700/10"
              >
                {sortOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="flex gap-2 overflow-x-auto rounded-lg border border-slate-200/80 bg-white p-1 shadow-sm">
              {statusFilters.map(([value, label]) => (
                <button
                  className={`min-h-10 shrink-0 rounded-md px-3 text-sm font-black transition ${
                    statusFilter === value
                      ? 'bg-[#0b2d63] text-white shadow-md shadow-blue-950/10'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-[#0b2d63]'
                  }`}
                  key={value}
                  onClick={() => {
                    setStatusFilter(value);
                    setPage(1);
                  }}
                  type="button"
                >
                  {label}
                </button>
              ))}
              </div>
            </div>
          </div>
        </div>

        {error ? (
          <div className="p-6">
            <EmptyState
              icon={AlertCircle}
              title="Unable to load elections"
              description={error.message || 'Supabase could not return election records.'}
            />
          </div>
        ) : isLoading ? (
          <div className="p-5">
            <SkeletonLoader variant="table" className="rounded-lg" />
          </div>
        ) : (
          <>
            <ElectionsTable elections={elections} isFetching={isFetching} />
            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-slate-100/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-bold text-slate-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-600 transition hover:text-[#0b2d63] disabled:opacity-50"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    type="button"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-600 transition hover:text-[#0b2d63] disabled:opacity-50"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    type="button"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </SectionCard>
    </div>
  );
}
