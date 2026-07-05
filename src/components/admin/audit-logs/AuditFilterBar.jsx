import { Search } from 'lucide-react';

const allFilter = 'All';

export default function AuditFilterBar({
  actionFilter,
  actions = [],
  actorFilter,
  actors = [],
  dateFrom,
  dateTo,
  electionFilter,
  elections = [],
  entityFilter,
  entityTypes = [],
  query,
  setActionFilter,
  setActorFilter,
  setDateFrom,
  setDateTo,
  setElectionFilter,
  setEntityFilter,
  setQuery,
  setSeverityFilter,
  severityFilter,
  severities = [],
}) {
  return (
    <div className="border-b border-slate-100/80 p-4 sm:p-5">
      <div className="grid gap-3 xl:grid-cols-[1fr_auto_auto_auto_auto] xl:items-center">
        <label className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200/80 bg-white px-4 text-slate-500 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-700/10">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search actor, action, entity, election, or metadata"
            type="search"
            value={query}
          />
        </label>
        <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setActionFilter(event.target.value)} value={actionFilter}>
          {[allFilter, ...actions].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setActorFilter(event.target.value)} value={actorFilter}>
          {[allFilter, ...actors].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setSeverityFilter(event.target.value)} value={severityFilter}>
          {[allFilter, ...severities].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setEntityFilter(event.target.value)} value={entityFilter}>
          {[allFilter, ...entityTypes].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr_1fr]">
        <select className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none" onChange={(event) => setElectionFilter(event.target.value)} value={electionFilter}>
          {[allFilter, ...elections].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <input
          className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none"
          onChange={(event) => setDateFrom(event.target.value)}
          type="date"
          value={dateFrom}
        />
        <input
          className="min-h-12 rounded-lg border border-slate-200/80 bg-white px-3 text-sm font-black text-slate-700 shadow-sm outline-none"
          onChange={(event) => setDateTo(event.target.value)}
          type="date"
          value={dateTo}
        />
      </div>
    </div>
  );
}
