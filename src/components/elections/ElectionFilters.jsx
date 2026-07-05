import { LayoutGrid, List, Search } from 'lucide-react';

const electionStatuses = ['all', 'scheduled', 'active', 'completed', 'archived'];

export function ElectionFilters({
  filters,
  sessions = [],
  setFilters,
  viewMode,
  setViewMode,
}) {
  return (
    <section className="rounded-2xl border border-white/80 bg-white/86 p-4 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="grid gap-3 lg:grid-cols-[1.5fr_0.8fr_0.8fr_0.8fr_auto]">
        <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-slate-500">
          <Search size={18} />
          <input
            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
            placeholder="Search elections"
            value={filters.search}
          />
        </label>

        <select
          className="min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
          onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
          value={filters.status}
        >
          {electionStatuses.map((status) => (
            <option key={status} value={status}>
              {status === 'all' ? 'All statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>

        <select
          className="min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
          onChange={(event) => setFilters((current) => ({ ...current, session: event.target.value }))}
          value={filters.session}
        >
          <option value="all">All sessions</option>
          {sessions.map((session) => (
            <option key={session} value={session}>
              {session}
            </option>
          ))}
        </select>

        <select
          className="min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 outline-none"
          onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value }))}
          value={filters.sort}
        >
          <option value="latest">Sort by latest</option>
          <option value="oldest">Sort by oldest</option>
          <option value="title">Sort by title</option>
        </select>

        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1">
          <button
            className={`flex h-10 items-center justify-center rounded-xl transition ${
              viewMode === 'grid' ? 'bg-[#0b2d63] text-white' : 'text-slate-500 hover:bg-slate-50'
            }`}
            onClick={() => setViewMode('grid')}
            type="button"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            className={`flex h-10 items-center justify-center rounded-xl transition ${
              viewMode === 'list' ? 'bg-[#0b2d63] text-white' : 'text-slate-500 hover:bg-slate-50'
            }`}
            onClick={() => setViewMode('list')}
            type="button"
          >
            <List size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
